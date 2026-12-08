// Item 73: Equipe sai do menu da conta e vai para + › Ajustes do app › Equipe › Usuarios (so admin). Uso: node item73.js [pasta do build] [largura]
const {chromium}=require('playwright');const fs=require('fs'),http=require('http'),path=require('path');
const mock=fs.readFileSync(__dirname+'/sbmock.js','utf8');const DIR=process.argv[2]||'/tmp/v73',W=Number(process.argv[3]||390);
const srv=http.createServer((q,r)=>{const u=new URL(q.url,'http://x');if(u.pathname==='/sb.js'){r.setHeader('content-type','text/javascript');return r.end(mock)}
  let f=u.pathname==='/'?'/index.html':u.pathname;const fp=path.join(DIR,f);if(!fs.existsSync(fp)){r.statusCode=404;return r.end()}
  let body=fs.readFileSync(fp);if(f.endsWith('.html'))body=String(body).replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase[^"]+/,'/sb.js');
  r.setHeader('content-type',f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.js')?'text/javascript':'application/octet-stream');r.end(body)}).listen(8703);
const seed={'equipamentos/EH-06':{codigo:'EH-06',tipo:'Escavadeira',alocacao:'DM1',area:'Planta',horimetro:6700,status:'ativo',itens:[]},'config/mecanicos':{lista:[{uid:'u1',nome:'Joao Silva',funcao:'Mecanico',mat:'101',ativo:true}]}};
let ok=0,bad=0;const R=(k,v,exp)=>{const pass=exp===undefined||JSON.stringify(v)===JSON.stringify(exp);pass?ok++:bad++;console.log((pass?'ok  ':'FALHA ')+k.padEnd(58),JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
async function abre(papel){const ctx=await b.newContext({viewport:{width:W,height:844},deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await ctx.addInitScript(([s,pp])=>{window.__SEED=s;window.__LOGGED=1;window.__PAPEL=pp;try{localStorage.setItem('frota.pinOk','u1')}catch(e){}},[seed,papel]);
  await p.goto('http://localhost:8703/');await p.waitForTimeout(2200);return {ctx,p,errs}}
const conta=async p=>{await p.click('#sync');await p.waitForTimeout(400);const t=await p.evaluate(()=>{const a=document.querySelector('#acct');return a?[...a.querySelectorAll('button.btn,.dg-r b')].map(x=>x.innerText.trim()):null});await p.mouse.click(5,830);await p.waitForTimeout(300);return t};
const ajustes=async p=>{if(!await p.isVisible('#fab'))return null;await p.click('#fab');await p.waitForTimeout(500);const aj=await p.$('[data-m="aj"]');if(!aj)return 'sem Ajustes';await aj.click();await p.waitForTimeout(500);
  return p.evaluate(()=>[...document.querySelectorAll('#sheet .mi b, #sheet .mg, #sheet h3, #sheet .g')].map(x=>x.innerText.trim()).filter(Boolean))};
for(const papel of ['admin','editor','consulta','mecanico']){const {ctx,p,errs}=await abre(papel);
  const c=await conta(p);R(papel+': menu da conta sem Equipe',c&&!c.includes('Equipe'),true);
  if(papel==='admin'){R('admin: menu da conta com o resto',c,c);R('admin: Importar dados continua',c.includes('Importar dados')&&c.includes('Sair'),true)}
  const L=await ajustes(p);
  if(papel==='admin'){R('admin: Ajustes › Equipe com Mecanicos e Usuarios',L&&L.includes('Mecanicos')&&L.includes('Usuarios'),true);
    R('admin: Usuarios logo depois de Mecanicos',L.indexOf('Usuarios')===L.indexOf('Mecanicos')+1,true);
    const rc=await p.evaluate(()=>{const b=[...document.querySelectorAll('#sheet .mi')].find(x=>/Usuarios/.test(x.innerText));const r=b.getBoundingClientRect(),t=b.querySelector('.tx b');return {h:Math.round(r.height),uma:t.getClientRects().length===1,sw:document.documentElement.scrollWidth<=innerWidth}});
    R('admin: linha Usuarios em uma linha, sem rolagem lateral',[rc.uma,rc.sw],[true,true]);
    await p.screenshot({path:`/home/claude/i73-menu-${W}.png`});
    const y0=await p.evaluate(()=>{const s=document.querySelector('#sheet .sh-body')||document.querySelector('#sheet');return s.scrollTop});
    await p.evaluate(()=>[...document.querySelectorAll('#sheet .mi')].find(x=>/Usuarios/.test(x.innerText)).click());await p.waitForTimeout(700);
    const eq=await p.evaluate(()=>{const o=document.querySelector('#lg');return o?{h1:o.querySelector('h1').innerText,n:o.querySelectorAll('[data-u]').length}:null});
    R('admin: Usuarios abre a tela Equipe de hoje',eq&&eq.h1,'Equipe');R('admin: lista com os usuarios',eq&&eq.n>=2,true);
    await p.screenshot({path:`/home/claude/i73-equipe-${W}.png`});
    await p.selectOption('#lg [data-u="u2"]','consulta');await p.waitForTimeout(500);
    R('admin: trocar papel grava como antes',await p.evaluate(()=>window.__SBT.perfis.get('u2').papel),'consulta');
    await p.click('#eq-ok');await p.waitForTimeout(500);
    R('admin: Concluir fecha e volta ao menu (sem pular)',await p.evaluate(y0=>!document.querySelector('#lg')&&!!document.querySelector('#sheet .mi')&&(document.querySelector('#sheet .sh-body')||document.querySelector('#sheet')).scrollTop===y0,y0),true)}
  else R(papel+': sem Usuarios no +',!L||typeof L==='string'||!L.includes('Usuarios'),true);
  R(papel+': erros de pagina',errs.length?errs.slice(0,3):'nenhum','nenhum');await ctx.close()}
console.log(`\n${ok} ok, ${bad} falhas`);await b.close();srv.close()})();
