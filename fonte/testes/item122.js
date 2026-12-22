// Item 122: Baterias, Dashboard novo (Quantidade / Valores R$), valor da bateria e quadro Garantia. PAPEL=admin|editor Uso: node item117.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
const SD=JSON.parse(fs.readFileSync(__dirname+'/item117_seed.json','utf8'));
html=html.replace('const OS_ON=true;','window.__T=()=>({S,NAV,render,openBat,formBat,batMover,batEtq,openEq,formEq,goBack,closeSheet,batAlertas,batVence,batUso,batById,batMarcaDe,etqQrM,rdShow,setRD:v=>{RD=v},batFolhas});const OS_ON=true;');
const TG={'CB-06':1,'MN-02':1,'CB-03':1,'VL-05':2,'RC-01':1,'CB-11':1,'CB-09':1,'EH-02':1,'CB-10':1,'RC-02':1,'CP-04':1,'CB-16':1,'CB-15':1,'MT-01':1,'PC-03':1,'EH-05':1,'PC-05':1,'VL-02':2,'VL-03':2,'CB-08':1,'CB-01':1,'PC-07':1,'CL-01':1,'VL-01':2,'PQ-01':3,'RHD-01':4,'CB-99':5};
const seed={'config/batSeq':{n:58},'config/categorias':{}};
Object.entries(TG).forEach(([c,t])=>{seed['equipamentos/'+c]={codigo:c,tipo:t===2?'Veiculo leve':t===4?'Rompedor hidraulico':'Caminhao basculante',marca:'M',modelo:'X',status:t===5?'inativo':'ativo',horimetro:100,itens:[],alocacao:t===3?'PQ':'DM1',area:'Mina',frente:'Geral'}});
Object.entries(SD).forEach(([p,b])=>{const {loc,de,...r}=b;seed[p]={...r,desde:de,perc:loc?[{eq:TG[loc]?loc:'',loc,de,ate:''}]:[]}});
const MOD={'baterias/bat-001':{valor:560,sit:'dsc',dsc:{data:'2026-10-01',mot:'Fim de vida'},perc:[{eq:'CB-06',loc:'CB-06',de:'2025-09-01',ate:'2026-10-01',mot:'Fim de vida'}]},
 'baterias/bat-002':{valor:560,sit:'dsc',dsc:{data:'2026-06-01',mot:'Defeito'},perc:[{eq:'CB-03',loc:'CB-03',de:'2026-01-01',ate:'2026-06-01',mot:'Defeito'}]},
 'baterias/bat-004':{valor:600,sit:'grd',perc:[{eq:'MN-02',loc:'MN-02',de:'2026-01-01',ate:'2026-02-01',mot:'Rodizio'}]},
 'baterias/bat-036':{valor:900},'baterias/bat-010':{gar:''},
 'baterias/bat-047':{valor:650,sit:'dsc',dsc:{data:'2026-12-10',mot:'Quebrada'},perc:[{eq:'PC-05',loc:'PC-05',de:'2026-10-27',ate:'2026-12-10',mot:'Quebrada'}]}};
Object.entries(MOD).forEach(([k,v])=>{if(!seed[k])throw 'sem '+k;Object.assign(seed[k],v)});
const PAP=process.env.PAPEL||'admin';
const page=q=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${q};${fake};window.__PWA=true;window.__db=__mkdb(${JSON.stringify(seed)});window.__srv=true;
let sq=58;setInterval(()=>{if(window.__srv)Object.entries(__store).forEach(([p,d])=>{if(/^baterias\\//.test(p)&&!d.cod){__db.doc(p).update({cod:'BAT-'+String(++sq).padStart(3,'0')});__db.doc('config/batSeq').set({n:sq})}})},150);
window.claude={use:async n=>n==="db"?window.__db:n==="assets"?{upload:async()=>({id:'f'+(++window.__nf)}),delete:async()=>{}}:null};window.__nf=0;window.__frotaEu={uid:'adm',papel:'${PAP}',nome:'Mario'}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,exp)=>{const ok=exp===undefined?v===true:JSON.stringify(v)===JSON.stringify(exp);ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(66),ok?'':JSON.stringify(v)+'  esperado '+JSON.stringify(exp))};
const OUT='/tmp/t122';fs.mkdirSync(OUT,{recursive:true});
const FIX=new Date('2026-12-19T14:00:00-04:00').getTime();
const qrjs=(()=>{for(const p of ['/tmp/qrcode.js'])try{return fs.readFileSync(p,'utf8')}catch(e){}return ''})();
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2,hasTouch:true,timezoneId:'America/Manaus',locale:'pt-BR'});
const rel=`{const D=Date,o=${FIX}-D.now();window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+o)}static now(){return D.now()+o}}}`;
await ctx.route('**/*',r=>{const u=r.request().url();return u.includes('qrcode')?r.fulfill({contentType:'text/javascript',body:qrjs}):u.startsWith('http://app.test')?r.fulfill({contentType:'text/html',body:page(rel)}):r.abort()});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='.toast{visibility:hidden}';document.head.appendChild(s)}));await p.goto('http://app.test/');await p.waitForTimeout(1500);
const W=t=>p.waitForTimeout(t||250),E=(f,a)=>p.evaluate(f,a),foto=n=>p.screenshot({path:`${OUT}/${n}-${WD}.png`});
const alto=async(n,h)=>{await p.setViewportSize({width:WD,height:h||1500});await W(200);await foto(n);await p.setViewportSize({width:WD,height:844});await W(120);await E(()=>document.body.classList.remove('kb'))};
const tx=s=>E(s=>{const e=document.querySelector(s);return e?e.textContent.trim():null},s);
const fora=s=>E(s=>[...document.querySelectorAll(s+' *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)}).length,s||'#app');
const cort=()=>E(()=>[...document.querySelectorAll('#app .es-n,#app .es-c,#app .pill,#app h2,#app .sb-rel-t,#app .pn-tabs button')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+1).map(e=>e.textContent.trim()));
const doc=id=>E(id=>__store['baterias/'+id],id);
const esc=async(c,v)=>{await p.click(c);await p.fill(c,v);await W(80);await p.keyboard.press('Tab');await W(80)};
const ADM=PAP==='admin';
const blk=t=>E(t=>{const f=[...document.querySelectorAll('.b22-c')].find(f=>f.querySelector('h3').textContent===t);return f?f.innerText.split('\n').map(x=>x.trim()).filter(Boolean).slice(1).join('|'):null},t);
const semR=()=>E(()=>!/R\$/.test(document.body.innerText));
await p.click('[data-acc="extras"]');await p.waitForTimeout(250);await p.click('[data-fr="bat"]');await W();await E(()=>{const {S,render}=__T();S.batV='dash';render()});await W();
R('Chave Quantidade | Valores so para o admin',await E(()=>!!document.querySelector('#b22-sg')),ADM);
R('Quadros (Quantidade)',await E(()=>[...document.querySelectorAll('.b22-c h3')].map(x=>x.textContent)),['Quanto duram','Por que saem','Onde mais troca','Idade pela compra','Compras x descartes']);
const gar=await E(()=>{const {S,batVence}=__T();return S.bat.filter(b=>b.sit!=='dsc'&&batVence(b)>='2026-12-19').length});
R('Como estamos',await E(()=>[...document.querySelectorAll('.b22-k>div')].map(x=>x.innerText.replace(/\s+/g,' ').trim())),['43 Aplicadas',gar+' Em garantia','6 m Duracao media']);
R('Legenda da situacao',await E(()=>[...document.querySelectorAll('.b22-lg button')].map(x=>x.innerText.replace(/\s+/g,' ').trim())),['Aplicadas 43','Guardadas 1','Sem local 9','Descartadas 3']);
R('Atencao: trocadas na garantia',await E(()=>[...document.querySelectorAll('.b22-ar')].map(x=>x.innerText.replace(/\s+/g,' ').trim()).find(t=>/Trocadas/.test(t))),'4 Trocadas dentro da garantia');
await p.click('.b22-ar:last-of-type');await W();R('Tocar abre a lista',await E(()=>[...document.querySelectorAll('.b22-al .lx-b:not([hidden]) .bt-tag')].map(x=>x.textContent)),['BAT-001','BAT-002','BAT-004','BAT-047']);
R('Quanto duram',await blk('Quanto duram'),'Media da aplicacao ao descarte, por marca|Mouradura mais|2 baterias|9 m|Heliar|1 bateria|44 d');
R('Por que saem',(await blk('Por que saem')).split('|').slice(1).join('|'),'1|1|1|1|Defeito|1|Fim de vida|1|Quebrada|1|Rodizio|1');
R('Onde mais troca',await blk('Onde mais troca'),'Equipamentos com mais trocas|PC-05|1 troca|ultima ha 9 d|CB-06|1 troca|ultima ha 3 m|CB-03|1 troca|ultima ha 7 m|Ver todos ›');
R('Idade pela compra',await E(()=>[...document.querySelectorAll('[data-bid]')].map(x=>x.innerText.replace(/\s+/g,' ').trim())),['25 ate 6 m','22 6 a 12 m','6 1 a 2 anos','0 + 2 anos']);
await p.click('[data-bid="2"]');await W();R('Caixa abre a lista ali',await E(()=>document.querySelectorAll('[data-bidl="2"]:not([hidden]) .es-r').length),6);
R('Compras x descartes',await E(()=>[...document.querySelectorAll('.b22-yx span')].map(x=>x.textContent).join()+' / '+[...document.querySelectorAll('.b22-g span')].map(x=>x.textContent).join()),'2025,2026 / 8,0,48,3');
R('Nada fora nem cortado (Quantidade)',[await fora(),await E(()=>[...document.querySelectorAll('.b22 span,.b22 b')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+1).map(e=>e.textContent))],[0,[]]);
await alto('dash-q-'+PAP,2400);
if(ADM){await p.click('[data-bdv="v"]');await W();
  R('Quadros (Valores)',await E(()=>[...document.querySelectorAll('.b22-c h3')].map(x=>x.textContent)),['Qual marca compensa','Onde mais gasta','Gasto por ano']);
  R('Como estamos R$',await E(()=>[...document.querySelectorAll('.b22-k>div')].map(x=>x.innerText.replace(/\s+/g,' ').trim())),['R$ 1.550 Gasto no ano','R$ 202 Por mes de uso','R$ 2.370 A recuperar']);
  R('Aviso valor informado',await tx('.b22-hn'),'Valor informado em 5 de 56 baterias');
  R('Atencao com R$',await E(()=>[...document.querySelectorAll('.b22-ar')].map(x=>x.innerText.replace(/\s+/g,' ').trim())[0]),'4 Trocadas na garantia R$ 2.370');
  R('Qual marca compensa',await blk('Qual marca compensa'),'Custo por mes de uso = valor medio / meses que dura|Marca\tValor medio\tDura\tPor mes|Heliar\tR$ 650\t44 d\tR$ 450|Mouracompensa\tR$ 560\t9 m\tR$ 62|Moura e a mais barata na compra e no uso.');
  R('Onde mais gasta',await blk('Onde mais gasta'),'Soma das baterias aplicadas desde o inicio|CP-04|1 bateria|R$ 900|PC-05|1 bateria|R$ 650|MN-02|1 bateria|R$ 600|Ver todos ›');
  R('Gasto por ano',await E(()=>[...document.querySelectorAll('.b22-g span')].map(x=>x.textContent)),['R$ 1.720','R$ 1.550']);
  R('Nada fora nem cortado (Valores)',[await fora(),await E(()=>[...document.querySelectorAll('.b22 span,.b22 b,.b22 td')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+1).map(e=>e.textContent))],[0,[]]);
  await alto('dash-v',1800);await p.click('[data-bdv="q"]');await W()}
else R('Editor: nenhum R$ no Dashboard',await semR());
// ficha
const fi=async id=>{await E(id=>{__T().NAV.length=0;__T().openBat(id)},id);await W(400)};
await fi('bat-036');
R('Ficha: numeros do topo',await E(()=>[...document.querySelectorAll('#sheet .bt-top>div')].map(x=>x.innerText.replace(/\s+/g,' ').trim())),ADM?['Esta em CP-04','Tempo de uso 145 dias','Pago R$ 900']:['Esta em CP-04','Tempo de uso 145 dias']);
R('Garantia',await E(()=>{const f=document.querySelector('#sheet .b22-gf');return [f.innerText.replace(/\s+/g,' ').trim(),getComputedStyle(f.querySelector('.b22-gh b')).color,f.querySelector('.b22-gl b.m').style.left]}),['GARANTIA faltam 7 m Compra 27/07/2026 Fim 27/07/2027','rgb(46, 125, 50)','39.726%']);
R('Garantia nao repete em Dados',await E(()=>!/Garantia/.test([...document.querySelectorAll('#sheet .fset')].find(f=>(f.querySelector('h3')||{}).textContent==='Dados').innerText)));
R('Ordem: topo, Garantia, Dados, Por onde passou',await E(()=>[...document.querySelectorAll('#sheet .bt-w>.fset')].map(f=>f.querySelector('.bt-top')?'topo':f.classList.contains('b22-gf')?'Garantia':(f.querySelector('h3')||{}).textContent)),['topo','Garantia','Dados','Por onde passou']);
R('Barra fina e fixa',await E(()=>{const g=document.querySelector('#sheet .b22-gl'),m=g.querySelector('.m').getBoundingClientRect();return [Math.round(g.getBoundingClientRect().height),Math.round(m.width),Math.round(m.height)]}),[4,2,10]);
R('Ficha sem nada fora',await fora('#sheet'),0);await foto('ficha-'+PAP);
if(!ADM)R('Editor: nenhum R$ na ficha',await semR());
await fi('bat-001');R('Descartada: Custo por mes',await E(()=>[...document.querySelectorAll('#sheet .bt-top>div')].map(x=>x.innerText.replace(/\s+/g,' ').trim()).slice(2)),ADM?['Custo por mes R$ 43']:[]);
await fi('bat-003');R('Vencida: barra cinza sem marcador',await E(()=>{const f=document.querySelector('#sheet .b22-gf');return [f.querySelector('.b22-gh b').textContent,f.querySelector('.b22-gl').classList.contains('off'),!!f.querySelector('.m')]}),['vencida em 06/11/2026',true,false]);
await fi('bat-010');R('Sem garantia: quadro escondido',await E(()=>!document.querySelector('#sheet .b22-gf')));
const fx=[['bat-047','2026-12-10'],];
// faixas de cor
const cor=await E(()=>{const {S,openBat,NAV}=__T();const b=S.bat.find(x=>x.id==='bat-036'),out=[];for(const c of ['2026-05-01','2026-02-10','2026-01-20','2025-12-29']){b.compra=c;NAV.length=0;openBat('bat-036');out.push(document.querySelector('#sheet .b22-gh b').textContent+' '+getComputedStyle(document.querySelector('#sheet .b22-gh b')).color)}b.compra='2026-07-27';return out});
R('Cores pela posicao do marcador',cor,['faltam 4 m rgb(179, 134, 0)','faltam 53 d rgb(224, 108, 0)','faltam 32 d rgb(198, 40, 40)','faltam 10 d rgb(198, 40, 40)']);
// cadastro
await E(()=>{__T().NAV.length=0;__T().formBat('bat-036')});await W(500);
R('Campo Valor so para o admin',await E(()=>!!document.querySelector('#bt-valor')),ADM);
if(ADM){R('Valor gravado aparece',await E(()=>document.querySelector('#bt-valor').value),'900');
  await p.click('.b22-dv');await W();await p.fill('#bt-vt','1.300,00');await p.fill('#bt-vq','2');await W();R('Ajuda para dividir',await tx('#bt-vr'),'R$ 1.300 ÷ 2 = R$ 650 cada');
  await p.click('#bt-vu');await W();R('Usar poe no campo',await E(()=>document.querySelector('#bt-valor').value),'650');
  await p.fill('#bt-valor','abc');await p.click('#sheet .hd-pri');await W(300);R('Valor invalido avisa',await tx('#bt-e'),'Valor invalido. Use so numeros, ex.: 650,00.');
  await p.fill('#bt-valor','655,50');await p.click('#sheet .hd-pri');await W(400);await p.click('#sheet [data-yes]').catch(()=>{});await W(500);R('Salva o valor',(await doc('bat-036')).valor,655.5);
  await E(()=>{__T().NAV.length=0;__T().formBat('bat-036')});await W(400);await p.fill('#bt-valor','');await p.click('#sheet .hd-pri');await W(400);await p.click('#sheet [data-yes]').catch(()=>{});await W(500);R('Opcional: vazio salva',(await doc('bat-036')).valor,'');
  await E(()=>{__T().NAV.length=0;__T().formBat('bat-036')});await W(400);R('Cadastro sem nada fora',await fora('#sheet'),0);await alto('cad-adm',1300)}
else{R('Editor: nenhum R$ no cadastro',await semR());await p.fill('#bt-modelo','X1');await p.click('#sheet .hd-pri');await W(400);await p.click('#sheet [data-yes]').catch(()=>{});await W(500);R('Editor salva sem apagar o valor',(await doc('bat-036')).valor,900)}
R('Sem erros',errs,[]);console.log(`\n${nok} ok, ${nfa} falha(s)`);await b.close();process.exit(nfa?1:0)})();
