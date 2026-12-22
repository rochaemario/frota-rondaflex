// Item 96: busca igual em todas as barras (app e mini app): "15w40", "15w 40" e "15W-40" dao o mesmo resultado. Uso: node item96.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
const src=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8'),fake=fs.readFileSync(__dirname+'/fakedb.js','utf8'),WD=Number(process.argv[3])||390;
const FN='S,NAV,render,goHome,abreCard,bTodas,bRank,bOrdSt,bAcha,openDelAbast,cbxLote,etqPicker,confEst,osMenuPick,eqFiltrar,esFilSheet,formPickDel,batEtq,catForm,catPick,CATD,formPickEdit,formGerir,vlkConf,vlkSet,iplTela,IPL,formEq,formFiltroAr,formTroca,formPickTr,formEditTroca,eqSearch,formAviso,formStock,openKits,formKit,osgFiltrar,openMecEst,osNova,osPickPrev,scgHTML,scgBind,osPickEst,formOS,osDraftNovo,addPicker,eqvBusca,formMovEst';
const html=src.replace('const OS_ON=true;',`window.__T=()=>({${FN}});const OS_ON=true;`);
const it=o=>({un:'un',minimo:0,qtd:9,tipo:'filtro',marca:'Tecfil',encaixe:['CB-05'],...o}),D='2026-12-20',ts=Date.now();
const seed={'config/mecanicos':{lista:[{uid:'mec-1',nome:'Ana',funcao:'Mecanico',mat:'1',ativo:true}]},'config/equivalencias':{pares:[]},
'equipamentos/CB-05':{codigo:'CB-05',tipo:'Caminhao basculante',marca:'Volvo',modelo:'VM-270',status:'ativo',serie:'SR-77/1',placa:'ABC-1D23',intervaloPrev:500,horimetro:1000,horimetroData:D,alocacao:'DM1',area:'Mina',frente:'Geral',
 itens:[{pid:'p1',desc:'Peca antiga sem ligacao',espec:'ZZ1',tipo:'outro',qtd:1,un:'un',ivSel:500}],catalogo:[]},
'equipamentos/EH-10':{codigo:'EH-10',tipo:'Escavadeira hidraulica',marca:'CAT',modelo:'336',status:'ativo',horimetro:500,horimetroData:D,alocacao:'DM1',area:'Mina',frente:'Geral',itens:[]},
'equipamentos/PC-01':{codigo:'PC-01',tipo:'Pa carregadeira',marca:'CAT',modelo:'966',status:'ativo',horimetro:500,horimetroData:D,alocacao:'DM1',area:'Mina',frente:'Geral',itens:[]},
'estoque/OL':it({alm:'LUB-0006',codigo:'LUB-0006',ref:'DELVAC',desc:'Oleo Mobil 15W-40',tipo:'oleo',un:'l',marca:'Mobil'}),
'estoque/O2':it({alm:'LUB-0040',codigo:'LUB-0040',ref:'TITAN',desc:'Oleo Mobil 15W-30',tipo:'oleo',un:'l',marca:'Mobil'}),
'estoque/HD':it({alm:'LUB-0011',codigo:'LUB-0011',ref:'RANDO',desc:'Oleo hidraulico 68',tipo:'oleo',un:'l',marca:'Ursa'}),
'estoque/FA':it({alm:'FIL-0009',codigo:'FIL-0009',ref:'PA-2840/1',desc:'Filtro de ar primario | Motor'}),
'estoque/FB':it({alm:'FIL-0013',codigo:'FIL-0013',ref:'AR-900',desc:'Filtro de ar secundario | Motor'}),
'estoque/K1':{alm:'',codigo:'KIT-CB-VM270-500H',desc:'KIT-CB-VM270-500H',kit:true,tipo:'kit',un:'kit',qtd:1,minimo:0,encaixe:[],kRot:'500H',comps:[{id:'FA',q:1},{id:'OL',q:2}]},
'estoque/K2':{alm:'',codigo:'KIT-EH-336-500H',desc:'KIT-EH-336-500H',kit:true,tipo:'kit',un:'kit',qtd:1,minimo:0,encaixe:[],kRot:'500H',comps:[{id:'HD',q:1}]},
'trocas/t1':{equipId:'CB-05',tipo:'preventiva',data:D,horimetro:900,itens:[],ts},'trocas/t2':{equipId:'EH-10',tipo:'preventiva',data:D,horimetro:400,itens:[],ts},
'baterias/b1':{cod:'BAT-001',serie:'G-121224/A1',marca:'Moura',sit:'apl',perc:[{loc:{eq:'CB-05'},de:D}]},
'os/a1':{num:41,o:{tipo:'cor',eq:'CB-05',hor:'1000',ts,data:D,fotos:[],resp:[],vinc:'',estado:'operando',concl:true,aconteceu:'Vazou oleo 15W-40',feito:'x',pecas:[{k:'sc',pk:'k1',nome:'Peca nova',qtd:1,un:'un'}],por:'mec-1',porNome:'Ana'}},
'os/a2':{num:42,o:{tipo:'cor',eq:'CB-05',hor:'1000',ts,data:D,fotos:[],resp:[],vinc:'',estado:'operando',concl:true,aconteceu:'Pneu furado',feito:'x',pecas:[],por:'mec-1',porNome:'Ana'}}};
const page=`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu={uid:'adm',papel:'admin',nome:'Mario'}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,ok,v)=>{ok?nok++:nfa++;console.log((ok?'ok    ':'FALHA ')+k.padEnd(52),ok?'':JSON.stringify(v).slice(0,700))};
const OLEO=['15w40','15w 40','15W-40','15 w 40'],OLEO2=['oleo 15w40','oleo 15w 40','Óleo 15W-40','15w40 oleo'],AR=['filtro pa2840','filtro pa 2840','filtro PA-2840','pa2840/1'],EQ=['cb05','cb 05','CB-05'],EQ2=['basculante vm270','basculante vm 270','basculante VM-270'];
const st={gr:[OLEO,OLEO2],sim:'15W-40',nao:'hidraulico 68'},ar={gr:[AR],sim:'primario',nao:'secundario'},eq={gr:[EQ,EQ2],sim:'CB-05',nao:'EH-10'},tag={gr:[EQ],sim:'CB-05',nao:'EH-10'},os={gr:[OLEO,OLEO2],sim:'15W-40',nao:'Pneu furado'};
const div=`(()=>{const d=document.createElement('div');d.id='x96';document.body.prepend(d);return d})()`;
const B=[ // nome, abrir, campo, casos
['Excluir abastecimento','T.openDelAbast()','#ab-q',{...tag,vazioOk:1}],
['Abastecer','T.S.focus="comb";T.cbxLote()','#cbx-q',{...tag,vazioOk:1}],
['Etiquetas',`T.etqPicker(${div},()=>{})`,'.ct-c',st],['Conferencia do estoque','T.confEst()','#cfe-q',st],
['Menu de OS','T.osMenuPick("ed")','#omp-q',os],['Equipamentos › Filtrar','T.eqFiltrar()','#eqff-q',{gr:[EQ,EQ2],conta:'#eqff-n',n:1}],
['Filtros de ar','T.abreCard("far")','#fq',{gr:[EQ,EQ2],igual:1}],['Preventivas','T.abreCard("manut")','#pq',{...eq,res:'#pq-r'}],
['Estoque','T.abreCard("estoque")','#esq',{...st,res:'.es-busca'}],['Estoque: filtro de ar','T.abreCard("estoque")','#esq',{...ar,res:'.es-busca'}],
['Excluir item','T.formPickDel("st")','#pd-q',st],['Excluir equipamento','T.formPickDel("eq")','#pd-q',eq],['Excluir kit','T.formPickDel("kit")','#pd-q',{gr:[['kit vm270','kit vm 270','KIT VM-270']],sim:'VM270',nao:'KIT-EH'}],
['Catalogo: outro equipamento','T.catForm("EH-10")','#cat-q',{...eq,nao:'PC-01'}],['Catalogo: do estoque','T.CATD["EH-10:"]={v:{},marc:[],extra:[]};T.catPick("EH-10","")','#cp-q',st],
['Editar item','T.formPickEdit("st")','#pe-q',st],['Editar equipamento','T.formPickEdit("eq")','#pe-q',eq],['Gerir itens','T.formGerir("st")','#gr-q',st],['Gerir equipamentos','T.formGerir("eq")','#gr-q',eq],
['Plano: adicionar','T.formEq("CB-05",1)','#p-q',{...st,res:'#p-qh'}],['Registrar filtro de ar','T.formFiltroAr("CB-05","Motor")','#a-q',{...ar,res:'#a-qh'}],['Registrar preventiva','T.formTroca("CB-05")','#t-q',{...st,res:'#t-qh',tira:/Cadastrar item.*/i}],
['Editar preventiva: lista','T.formPickTr()','#pt-q',tag],['Editar preventiva: adicionar','T.formEditTroca("t1")','#et-add',{...st,res:'#et-addh'}],
['Escolher equipamento','T.formTroca()','.eqs-in',{...eq,res:'.eqs-in+.sug'}],
['Encaixe de fabrica','T.formStock("HD")','#s-encq',{gr:[['eh10','eh 10','EH-10']],sim:'EH-10',nao:'PC-01',res:'#s-encr'}],
['Equivalente de (cadastro)','T.formStock("HD");setTimeout(()=>{const a=document.querySelector("#s-eq114 .ct-add,[data-eq114ad]");a&&a.click()},200)','.eq114q',{...st,res:'.sug-w:has(.eq114q) .sug'}],
['Kits','T.openKits()','#km-q',{gr:[['cb05','cb 05','CB-05'],['basculante vm270','basculante vm 270','basculante VM-270']],igual:1}],
['Kit: equipamento','T.formKit("K2")','#k-encq',{...eq,nao:'PC-01',res:'#k-encr'}],['Kit: item','T.formKit("K2")','#k-q',{...st,res:'#k-qh',tira:/Cadastrar item.*/i}],
['OS › Filtrar','T.osgFiltrar()','#osgf-q',{gr:[OLEO,OLEO2],igual:1}],
['Equivalentes',`T.eqvBusca(${div},new Set(),()=>{})`,'.ct-c',st],['Lista de compra',`T.addPicker(${div},()=>false,()=>{},()=>{});document.querySelector("#x96 .ct-add").click()`,'.ct-c',{...st,tira:/Adicionar ".*" avulso/i}],
['Nova entrada','T.formMovEst("entrada")','#mv-c',{...st,res:'#mv-hit'}],['Nova saida','T.formMovEst("saida")','#mv-c',{...st,res:'#mv-hit'}],['Cadastro novo','T.formStock()','#s-idq',{...st,tira:/Cadastrar .*/i}],
['Mini app: Estoque','T.openMecEst()','#me-q',st],['Mini app: Nova OS','T.osNova()','#osn-q',eq],['OS: adicionar item','T.osPickPrev({eq:"CB-05"},()=>{})','#pp-q',{...st,res:'#pp-l'}],['OS: peca do estoque','T.osPickEst(()=>{})','#pe-q',{...st,res:'#pe-l'}],
['OS: vincular','T.S.osDraft=T.osDraftNovo("CB-05");T.formOS();setTimeout(()=>document.querySelector("[data-vadd]").click(),250)','#vk-q',{...os,res:'#vk-l'}],['OS: trocar equipamento','T.S.osDraft=T.osDraftNovo("EH-10");T.formOS();setTimeout(()=>document.querySelector("[data-troca]").click(),250)','#te-q',{...eq,nao:'PC-01',res:'#te-l'}],
['Aviso: anexar item','T.formAviso({para:[],anexos:[]});setTimeout(()=>{const a=document.querySelector("[data-ax=item]");a&&a.click()},200)','#avn-q',{...st,res:'#avn-h'}],
['Estoque › Filtrar: equipamento','T.S.focus="estoque";T.esFilSheet();setTimeout(()=>{const a=document.querySelector("[data-efr=eq],[data-row=eq],[data-efo=eq]");a&&a.click()},200)','#ef-tag',{gr:[EQ],conta:'#xf-ver',n:'Ver 5'}],
['Plano: escolher na linha','T.formEq("CB-05",1);setTimeout(()=>document.querySelector("[data-pesc]").click(),250)','[data-pescq]',{...st,res:'.pe-escr'}],
['Baterias','T.S.focus="bat";T.render()','#bat-q',{gr:[EQ],igual:1}],
['OS: ligar peca sem cadastro',`const v={pecas:[{k:'sc',pk:'k1',nome:'Peca',qtd:1,un:'un'}]},s={open:'k1',q:''},h=${div};h.innerHTML=T.scgHTML(v,s);T.scgBind(h,v,s,{})`,'.scg-q',{...st,res:'.scg-res'}],
];
const SO=process.env.SO;(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const ctx=await b.newContext({viewport:{width:WD,height:844},timezoneId:'America/Manaus'});const errs=[];
await ctx.route('**/*',r=>r.request().url().startsWith('http://app.test')?r.fulfill({contentType:'text/html',body:page}):r.abort());
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
for(const [nome,abrir,campo,c] of B.filter(x=>!SO||new RegExp(SO).test(x[0]))){await p.goto('http://app.test/');await p.evaluate(()=>{try{localStorage.clear();sessionStorage.clear()}catch(e){}});await p.reload();await p.waitForFunction(()=>window.__T&&__T().S.estoque&&__T().S.estoque.length>4,null,{timeout:9000}).catch(()=>{});await p.waitForTimeout(150);
  try{await p.evaluate(a=>{const T=__T();return (async()=>{eval(a)})()},abrir);await p.waitForTimeout(550)}catch(e){R(nome,false,'nao abriu: '+e.message.slice(0,200));continue}
  if(!await p.$(campo)){R(nome,false,'campo '+campo+' nao achado');continue}
  const le=()=>p.evaluate(([campo,c])=>{const i=document.querySelector(campo);let el=c.conta?document.querySelector(c.conta):c.res?document.querySelector(c.res):i.closest('#x96,.sheet,#sheet,.os-md,#app')||document.body;return el?el.innerText.replace(/\s+/g,' '):''},[campo,c]);
  const poe=async q=>{await p.evaluate(([s,q])=>{const i=document.querySelector(s);i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new KeyboardEvent('keydown',{key:'F1',bubbles:true}))},[campo,q]);await p.waitForTimeout(300);let t=await le();if(c.tira)t=t.replace(c.tira,'');return t};
  let det=null;for(const g of c.gr){const rs=[];for(const q of g)rs.push([q,await poe(q)]);
    const x=rs.find(r=>r[1]!==rs[0][1]);if(x){det={dif:[rs[0],x]};break}
    if(c.n!=null&&!rs[0][1].startsWith(c.n+' ')){det=rs[0];break}
    if(c.sim&&!c.vazioOk){const y=rs.find(([,t])=>!t.includes(c.sim)||t.includes(c.nao));if(y){det=y;break}}}
  R(nome,!det,det)}
// ordem e regra
const T=(f,a)=>p.evaluate(f,a);
R('15w40 nao traz o 15W-30 (nem pelo LUB-0040)',await T(()=>['15w40','15w 40','15W-40'].every(q=>__T().S.estoque.filter(s=>__T().bAcha(q,[s.desc,s.alm,s.ref])).map(s=>s.id).join()==='OL')));
R('ordem: codigo igual, comeca, palavra, contem',await T(()=>JSON.stringify(['lub6','oleo','15w40','obil'].map(q=>__T().bRank(q,['LUB-0006','DELVAC'],'Oleo Mobil 15W-40')))==='[0,1,2,3]'));
R('so simbolos nao esconde nada',await T(()=>__T().bAcha('-/',['x'])));
// nenhuma barra com filtro proprio
const L=src.split('\n').filter(l=>/bTodas\(/.test(l)&&!/^const (bTodas|bAcha)/.test(l));R('nenhuma barra fora da funcao comum',!L.length,L.map(l=>l.slice(0,120)));
R('sem erros de JavaScript',!errs.length,errs.slice(0,4));console.log(`\n${nok} ok, ${nfa} falhas`);await b.close()})();
