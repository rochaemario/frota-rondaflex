// Item 86: botao Relatorio no cabecalho (Preventivas e Filtros de ar), redondo como o "‹", icone azul e "Relatorio" pequeno embaixo.
// Uso: node item86.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render});const OS_ON=true;');
const seed={'equipamentos/EH-01':{codigo:'EH-01',tipo:'Escavadeira',status:'ativo',intervaloPrev:250,horimetro:1000,horimetroData:'2026-11-30',itens:[]},
 'trocas/fr1':{tipo:'filtro_ar',sub:'Motor',servico:'Troca',equipId:'EH-01',data:'2026-09-15',horimetro:700,itens:[],ajuste:true,resp:'',obs:''}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(62),JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page({uid:'adm',papel:'admin',nome:'Mario'})}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
const W=ms=>p.waitForTimeout(ms||400);
const med=()=>p.evaluate(()=>{const sb=document.querySelector('.subbar'),r=sb.querySelector('.sb-rel'),hb=sb.querySelector('.homebar'),h2=sb.querySelector('h2');if(!r)return null;
  const c=r.querySelector('.sb-rel-c'),t=r.querySelector('.sb-rel-t'),rb=r.getBoundingClientRect(),cb=c.getBoundingClientRect(),hbb=hb.getBoundingClientRect(),sbb=sb.getBoundingClientRect(),tb=t.getBoundingClientRect(),cs=getComputedStyle(c),hs=getComputedStyle(hb);
  return {cw:Math.round(cb.width),hw:Math.round(hbb.width),bord:[cs.borderTopColor===hs.borderTopColor,cs.backgroundColor===hs.backgroundColor],ic:getComputedStyle(c.querySelector('svg')).color,tfs:getComputedStyle(t).fontSize,tc:getComputedStyle(t).color,
    alvo:[Math.round(rb.width),Math.round(rb.height)],dir:Math.round(innerWidth-cb.right),tUmaLinha:tb.height<14,dentro:tb.bottom<=sbb.bottom+1&&cb.top>=sbb.top-1,h2Linha:h2.getBoundingClientRect().height<30,cabe:sb.scrollWidth<=sb.clientWidth+1,sbh:Math.round(sbb.height),corpoTb:!!document.querySelector('#app .tb [data-a="rel-pv"],#app .tb [data-a="rel-far"]')}});
for(const [k,rel,tt] of [['manut','rel-pv','Preventivas'],['far','rel-far','Filtros de ar']]){
  await p.evaluate(k=>{const T=__T();T.S.focus=k;T.render()},k);await W(500);
  const m=await med();
  R(`${tt}: botao no cabecalho e faixa do corpo saiu`,m&&[m.corpoTb,rel],!!m&&!m.corpoTb&&await p.evaluate(r=>!!document.querySelector(`.subbar [data-a="${r}"]`),rel));
  R(`${tt}: circulo do mesmo tamanho e estilo do "‹"`,m&&[m.cw,m.hw,m.bord],m.cw===m.hw&&m.bord.every(Boolean));
  R(`${tt}: icone azul, "Relatorio" ~10 px azul em uma linha`,m&&[m.ic,m.tfs,m.tc],m.ic==='rgb(0, 51, 160)'&&m.tfs==='10px'&&m.tc==='rgb(0, 51, 160)'&&m.tUmaLinha);
  R(`${tt}: alvo de toque >= 44 px, a direita, dentro da faixa`,m&&[m.alvo,m.dir,m.dentro,m.sbh],m.alvo[0]>=44&&m.alvo[1]>=44&&m.dir<=20&&m.dentro);
  R(`${tt}: titulo em uma linha, nada sai da faixa`,m&&[m.h2Linha,m.cabe],m.h2Linha&&m.cabe);
  await p.screenshot({path:`/tmp/t86-${k}-${WD}.png`,clip:{x:0,y:0,width:WD,height:260}});
  await p.evaluate(r=>document.querySelector(`.subbar [data-a="${r}"]`).click(),rel);await W(800);
  R(`${tt}: tocar abre o relatorio (mesmo de hoje)`,await p.evaluate(()=>document.querySelector('#sheet .sh-tt')&&document.querySelector('#sheet .sh-tt').innerText.replace(/\s+/g,' ')),await p.evaluate(()=>/Relatorio/i.test((document.querySelector('#sheet .sh-tt')||{}).innerText||'')));
  await p.evaluate(()=>document.querySelector('#sheet [data-back]').click());await W(500);
}
await p.evaluate(()=>{const T=__T();T.S.focus='equip';T.render()});await W(400);
R('Outras telas sem o botao',null,await p.evaluate(()=>!document.querySelector('.sb-rel')));
await p.evaluate(()=>{const T=__T();T.S.focus='mnt';T.render()});await W(400);
R('Manutencoes (menu) sem o botao',null,await p.evaluate(()=>!document.querySelector('.sb-rel')));
R('Sem erros na pagina',errs,errs.length===0);
console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
