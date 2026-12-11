// Item 90: Painel › Equipamentos: linha amarela "Fora do cronograma" / "Sem ultima preventiva" (uma pilula por TAG).
// Uso: node item90.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,render,NAV});const OS_ON=true;');
const it=(pid,desc,iv,o={})=>({pid,desc,espec:'',qtd:1,un:'un',ivSel:iv,ultimaH:'',ultimaData:'',proxH:'',...o});
const tr=(eq,h)=>({tipo:'preventiva',equipId:eq,data:'2026-11-01',horimetro:h,itens:[],resp:'',obs:''});
const seed={
 'equipamentos/EH-03':{codigo:'EH-03',tipo:'Escavadeira hidraulica',status:'ativo',horimetro:1000,horimetroData:'2026-12-09',itens:[it('a','Filtro de oleo','aval')]},          // so sob avaliacao -> fora
 'equipamentos/MN-02':{codigo:'MN-02',tipo:'Motoniveladora',status:'ativo',horimetro:800,horimetroData:'2026-12-09',itens:[]},                                                 // sem plano -> fora (e sem ultima: so fora)
 'equipamentos/PC-01':{codigo:'PC-01',tipo:'Pa carregadeira',status:'ativo',intervaloPrev:250,horimetro:100,horimetroData:'2026-12-09',itens:[it('b','Filtro de oleo',250)]}, // sem preventiva, nao novo -> sem ultima
 'equipamentos/RC-03':{codigo:'RC-03',tipo:'Rolo compactador',status:'ativo',intervaloPrev:500,horimetro:100,horimetroData:'2026-12-09',novo0:true,itens:[it('c','Filtro de oleo',500)]}, // novo -> nada
 'equipamentos/CB-07':{codigo:'CB-07',tipo:'Caminhao basculante',status:'ativo',alocacao:'PQ',horimetro:500,horimetroData:'2026-12-09',itens:[it('d','Filtro de ar',null,{ivSel:''})]}, // PQ sem intervalo -> fora
 'equipamentos/RHD-01':{codigo:'RHD-01',tipo:'Rompedor hidraulico',status:'ativo',itens:[]},                                                                                  // implemento -> nada
 'equipamentos/CB-09':{codigo:'CB-09',tipo:'Caminhao basculante',status:'inativo',horimetro:10,itens:[]},                                                                       // inativo -> nada
 'equipamentos/CB-01':{codigo:'CB-01',tipo:'Caminhao basculante',status:'ativo',intervaloPrev:250,horimetro:1300,horimetroData:'2026-12-09',itens:[it('e','Filtro de oleo',250,{ultimaH:1000,ultimaData:'2026-11-01'})]}, // vencida, ok
 'equipamentos/CB-02':{codigo:'CB-02',tipo:'Caminhao basculante',status:'ativo',intervaloPrev:250,horimetro:1100,horimetroData:'2026-12-09',itens:[it('f','Filtro de oleo',250,{ultimaH:1000,ultimaData:'2026-11-01'})]}, // em dia
 'trocas/t1':tr('CB-01',1000),'trocas/t2':tr('CB-02',1000),'trocas/t3':tr('EH-03',900),'trocas/t4':tr('CB-07',400),
 'config/mecanicos':{lista:[]}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(62),JSON.stringify(v))};
const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const eu of [{uid:'adm',papel:'admin',nome:'Mario'},{uid:'c',papel:'consulta',nome:'Ze'}]){const errs=[];
const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu)}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
const W=ms=>p.waitForTimeout(ms||400);const P=eu.papel+': ';
const rows=()=>p.evaluate(()=>[...document.querySelectorAll('#sec-painel .pn-r')].map(r=>[r.querySelector('.pn-c')&&r.querySelector('.pn-c').textContent,[...r.querySelectorAll('.pn-k')].map(k=>k.textContent),(r.querySelector('.pn-s')||{}).className]));
const L=await rows();
R(P+'linhas do Painel (ordem: vencidas, depois amarelas pela TAG)',L.map(x=>x[0]),igual(L.map(x=>x[0]),['CB-01','CB-07','EH-03','MN-02','PC-01']));
const pil=Object.fromEntries(L.map(x=>[x[0],x[1]]));
R(P+'EH-03 so sob avaliacao: Fora do cronograma',pil['EH-03'],igual(pil['EH-03'],['Fora do cronograma']));
R(P+'MN-02 sem plano e sem preventiva: so Fora do cronograma',pil['MN-02'],igual(pil['MN-02'],['Fora do cronograma']));
R(P+'PC-01 sem preventiva, nao novo: Sem ultima preventiva',pil['PC-01'],igual(pil['PC-01'],['Sem ultima preventiva']));
R(P+'CB-07 em PQ, item sem intervalo: entra (Fora do cronograma)',pil['CB-07'],igual(pil['CB-07'],['Fora do cronograma']));
R(P+'Novo, implemento, inativo e em dia nao aparecem',L.map(x=>x[0]),!L.some(x=>['RC-03','RHD-01','CB-09','CB-02'].includes(x[0])));
R(P+'linha amarela',L.filter(x=>x[0]!=='CB-01').map(x=>x[2]),L.filter(x=>x[0]!=='CB-01').every(x=>/warn/.test(x[2])));
const cab=await p.evaluate(()=>[document.querySelector('.pnb-n').textContent,document.querySelector('[data-pntab="eq"] b').textContent,document.querySelector('[data-pntab="eq"] b').className]);
R(P+'conta nas pendencias e no numero da aba',cab,cab[0]==='5 pendencias'&&cab[1]==='5');
const fit=await p.evaluate(()=>[...document.querySelectorAll('#sec-painel .pn-h')].every(h=>h.scrollWidth<=h.clientWidth+1));
R(P+`nada sai da linha (${WD} px)`,fit,fit);
await p.screenshot({path:`/tmp/t90-${eu.papel}-${WD}.png`});
// tocar
const abre=async(tag)=>{await p.evaluate(t=>[...document.querySelectorAll('#sec-painel .pn-r')].find(r=>r.querySelector('.pn-c').textContent===t).querySelector('.pn-h').click(),tag);await W(900);
  return p.evaluate(()=>({tt:((document.querySelector('#sheet .sh-tt')||{}).innerText||'').replace(/\s+/g,' '),prev:!!document.querySelector('#sheet #fe-prev'),ulp:!!document.querySelector('#sheet #fup')}))};
const fecha=async()=>{await p.evaluate(()=>{const T=__T();T.NAV.length=0;document.querySelector('#scrim').click()});await W(500)};
let o=await abre('EH-03');
R(P+'Fora do cronograma abre '+(eu.papel==='admin'?'Editar equipamento › Preventivas':'a ficha'),o,eu.papel==='admin'?o.prev:!o.prev&&/EH-03/.test(o.tt));await fecha();
o=await abre('PC-01');
R(P+'Sem ultima preventiva abre '+(eu.papel==='admin'?'Informar ultima preventiva':'a ficha'),o,eu.papel==='admin'?o.ulp&&/Informar ultima preventiva/.test(o.tt):!o.ulp&&/PC-01/.test(o.tt));await fecha();
if(eu.papel==='admin'){
  // resolver: informar a ultima do PC-01 -> some; plano do MN-02 acertado sem ultima -> troca para Sem ultima
  await p.evaluate(async()=>{await window.__db.doc('trocas/t9').set({tipo:'preventiva',equipId:'PC-01',data:'2026-12-01',horimetro:90,itens:[],ajuste:true});
    await window.__db.doc('equipamentos/MN-02').update({intervaloPrev:250,itens:[{pid:'g',desc:'Filtro de oleo',espec:'',qtd:1,un:'un',ivSel:250,ultimaH:'',ultimaData:'',proxH:''}]})});await W(900);
  const L2=await rows();const p2=Object.fromEntries(L2.map(x=>[x[0],x[1]]));
  R(P+'resolvido some sozinho (PC-01)',L2.map(x=>x[0]),!p2['PC-01']);
  R(P+'plano acertado sem ultima: pilula troca sozinha (MN-02)',p2['MN-02'],p2['MN-02'].includes('Sem ultima preventiva')&&!p2['MN-02'].includes('Fora do cronograma'));
  // vencida + sem ultima na mesma TAG: uma linha so, com as duas informacoes
  await p.evaluate(async()=>{await window.__db.doc('equipamentos/MN-02').update({horimetro:900})});await W(900);
  const L3=await rows();R(P+'TAG com vencida e alerta: uma linha so',L3.filter(x=>x[0]==='MN-02').map(x=>x[1]),L3.filter(x=>x[0]==='MN-02').length===1);
  const f3=await p.evaluate(()=>[...document.querySelectorAll('#sec-painel .pn-h')].map(h=>{const c=h.querySelector(':scope>svg.chev');return [h.scrollWidth<=h.clientWidth+1,!c||c.getBoundingClientRect().right<=h.getBoundingClientRect().right+0.5,[...h.querySelectorAll('.pn-k')].map(k=>k.textContent).join('/')]}));R(P+`linha com duas pilulas cabe, seta dentro (${WD} px)`,f3,f3.every(x=>x[0]&&x[1]));
  await p.screenshot({path:`/tmp/t90-dupla-${WD}.png`});
}
R(P+'Sem erros na pagina',errs,errs.length===0);await ctx.close()}
console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
