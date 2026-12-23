// Item 131: transforma o artefato "Ficha tecnica por partes" (index.html salvo) no arquivo que o app recebe
// em + › Ajustes do app › Dados › Fichas tecnicas. Uso: node empacotar-ficha.js artefato.html TAG saida.json
// O arquivo gerado tem fotos e PDF: NUNCA guardar no repositorio (e publico). Entregar ao Mario pelo chat.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const [,,ent,tag,sai]=process.argv;
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:390,height:844}});
await p.route('**/*',r=>/^(file|data):/.test(r.request().url())?r.continue():r.abort());await p.goto('file://'+path.resolve(ent));await p.waitForTimeout(1500);
const o=await p.evaluate(()=>{const fotos={},ks={};let n=0;const limpa=el=>{const c=el.cloneNode(true);c.querySelectorAll('img').forEach(i=>{const u=i.getAttribute('src');if(!ks[u]){ks[u]='f'+(++n);fotos[ks[u]]=u}i.removeAttribute('src');i.dataset.ft=ks[u]});
    c.querySelectorAll('[data-s]').forEach(x=>{const k=x.dataset.s;x.removeAttribute('data-s');x.dataset.fts=k;if(x.classList.contains('lk')&&k==='filtros')x.dataset.p='Hidraulico de retorno'});return c};
  const g=document.querySelector('.ng'),id=limpa(document.querySelector('.cd.id')).outerHTML;
  const partes=[...g.querySelectorAll('button')].map(x=>{x.click();return {k:x.dataset.s,t:x.textContent.trim(),h:limpa(document.querySelector('#pt')).innerHTML}});
  return {id,partes,fotos,pdf:document.querySelector('#pdfb').textContent.trim(),pgs:document.querySelector('#pdfp').textContent.trim().split('\n').map(x=>x.trim())}});
const nome=(fs.readFileSync(ent,'utf8').match(/const NOME='([^']+)'/)||[])[1],rev=(/Revisao (\d+)/.exec(nome)||[])[1];
const r={frotaFicha:1,ficha:{tag,rev,id:o.id,partes:o.partes,fotos:o.fotos},pdf:{nome,pdf:o.pdf,pgs:o.pgs}};fs.writeFileSync(sai,JSON.stringify(r));
console.log(tag,'rev',rev,nome,'partes',o.partes.length,'fotos',Object.keys(o.fotos).length,'paginas',o.pgs.length,'ficha KB',Math.round(JSON.stringify(r.ficha).length/1024),'pdf KB',Math.round(JSON.stringify(r.pdf).length/1024));await b.close()})().catch(e=>{console.error(e);process.exit(1)});
