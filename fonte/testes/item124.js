// Item 124: ajustes da varredura do cartao Baterias. Baterias, Dashboard novo (Quantidade / Valores R$), valor da bateria e quadro Garantia. PAPEL=admin|editor Uso: node item117.js [frota.html] [largura]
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
const OUT='/tmp/t124';fs.mkdirSync(OUT,{recursive:true});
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

const fi=async id=>{await E(id=>{__T().NAV.length=0;__T().openBat(id)},id);await W(400)};
await p.click('[data-acc="extras"]');await p.waitForTimeout(250);await p.click('[data-fr="bat"]');await W();
await fi('bat-001');
if(PAP==='admin')R('Ficha: 3 numeros do mesmo tamanho',await E(()=>[...new Set([...document.querySelectorAll('#sheet .bt-top>div>b')].map(b=>getComputedStyle(b).fontSize))].length),1);
await fi('bat-036');
R('Garantia no estilo dos outros titulos',await E(()=>{const a=getComputedStyle(document.querySelector('#sheet .b22-gh h3')),b=getComputedStyle([...document.querySelectorAll('#sheet .fset>h3')].find(h=>h.textContent==='Dados'));return [a.fontSize===b.fontSize,a.textTransform===b.textTransform,a.color===b.color,a.fontWeight===b.fontWeight]}),[true,true,true,true]);
R('Toque da serie com 44 px ou mais',await E(()=>{const c=document.querySelector('#sheet .spec .cp'),r=c.getBoundingClientRect(),x=r.left+r.width/2,ok=y=>{const e=document.elementFromPoint(x,y);return !!e&&(e===c||c.contains(e))};return [ok(r.top-8),ok(r.bottom+8)]}),[true,true]);
await E(()=>{const {S,NAV,closeSheet,render}=__T();NAV.length=0;closeSheet();S.batV='dash';render()});await W(400);
R('Como estamos: rotulos em 1 linha',await E(()=>[...document.querySelectorAll('.b22-k span')].every(s=>s.getClientRects().length===1&&s.scrollWidth<=s.clientWidth+1)));
R('Legenda em 2 colunas alinhadas',await E(()=>{const L=[...document.querySelectorAll('.b22-lg button')].map(b=>Math.round(b.getBoundingClientRect().left));return [L[0]===L[2],L[1]===L[3],L[0]<L[1]]}),[true,true,true]);
if(PAP==='admin'){await p.click('[data-bdv="v"]');await W();R('Valores: rotulos em 1 linha',await E(()=>[...document.querySelectorAll('.b22-k span')].every(s=>s.getClientRects().length===1&&s.scrollWidth<=s.clientWidth+1)))}
await E(()=>{const {S,render}=__T();S.batV='';S.batTab='gar';render()});await W(400);
R('Garantias: serie sem cortar',await E(()=>[...document.querySelectorAll('#bat-c .bt-sr')].filter(e=>e.offsetParent&&(e.scrollWidth>e.clientWidth+1||getComputedStyle(e).textOverflow==='ellipsis')).length),0);
if(PAP==='admin'){await E(()=>{__T().NAV.length=0;__T().formBat('bat-036')});await W(500);R('Valor pago com o fundo dos outros campos',await E(()=>getComputedStyle(document.querySelector('.b22-in')).backgroundColor===getComputedStyle(document.querySelector('#bt-gar')).backgroundColor))}
R('Nada fora',await fora('#sheet')+await fora(),0);
R('Sem erros',errs,[]);console.log(`\n${nok} ok, ${nfa} falha(s)`);await b.close();process.exit(nfa?1:0)})();
