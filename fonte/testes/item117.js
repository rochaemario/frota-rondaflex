// Item 117: cartao Bateria. Uso: node item117.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
const SD=JSON.parse(fs.readFileSync(__dirname+'/item117_seed.json','utf8'));
html=html.replace('const OS_ON=true;','window.__T=()=>({S,NAV,render,openBat,formBat,batMover,batEtq,openEq,formEq,goBack,closeSheet,batAlertas,batVence,batUso,batById,batMarcaDe,etqQrM,rdShow,setRD:v=>{RD=v},batFolhas});const OS_ON=true;');
const TG={'CB-06':1,'MN-02':1,'CB-03':1,'VL-05':2,'RC-01':1,'CB-11':1,'CB-09':1,'EH-02':1,'CB-10':1,'RC-02':1,'CP-04':1,'CB-16':1,'CB-15':1,'MT-01':1,'PC-03':1,'EH-05':1,'PC-05':1,'VL-02':2,'VL-03':2,'CB-08':1,'CB-01':1,'PC-07':1,'CL-01':1,'VL-01':2,'PQ-01':3,'RHD-01':4,'CB-99':5};
const seed={'config/batSeq':{n:58},'config/categorias':{}};
Object.entries(TG).forEach(([c,t])=>{seed['equipamentos/'+c]={codigo:c,tipo:t===2?'Veiculo leve':t===4?'Rompedor hidraulico':'Caminhao basculante',marca:'M',modelo:'X',status:t===5?'inativo':'ativo',horimetro:100,itens:[],alocacao:t===3?'PQ':'DM1',area:'Mina',frente:'Geral'}});
Object.entries(SD).forEach(([p,b])=>{const {loc,de,...r}=b;seed[p]={...r,desde:de,perc:loc?[{eq:TG[loc]?loc:'',loc,de,ate:''}]:[]}});
const PAP=process.env.PAPEL||'admin';
const page=q=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${q};${fake};window.__PWA=true;window.__db=__mkdb(${JSON.stringify(seed)});window.__srv=true;
let sq=58;setInterval(()=>{if(window.__srv)Object.entries(__store).forEach(([p,d])=>{if(/^baterias\\//.test(p)&&!d.cod){__db.doc(p).update({cod:'BAT-'+String(++sq).padStart(3,'0')});__db.doc('config/batSeq').set({n:sq})}})},150);
window.claude={use:async n=>n==="db"?window.__db:n==="assets"?{upload:async()=>({id:'f'+(++window.__nf)}),delete:async()=>{}}:null};window.__nf=0;window.__frotaEu={uid:'adm',papel:'${PAP}',nome:'Mario'}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,exp)=>{const ok=exp===undefined?v===true:JSON.stringify(v)===JSON.stringify(exp);ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(66),ok?'':JSON.stringify(v)+'  esperado '+JSON.stringify(exp))};
const OUT='/tmp/t117';fs.mkdirSync(OUT,{recursive:true});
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
// ---- principal
R('Ordem dos cartoes',await E(()=>[...document.querySelectorAll('#app [data-acc] h2')].map(x=>x.textContent)),['Frota','Estoque','Baterias','Extras']);await foto('home');
await p.click('[data-acc="bat"]');await W();
if(PAP==='consulta'){R('Consulta: so Dashboard, sem Alertas',await E(()=>[[...document.querySelectorAll('.sb-rel-t')].map(x=>x.textContent),!!document.querySelector('[data-bav]')]),[['Dashboard'],false]);
 await p.click('[data-bat="bat-003"]');await W();R('Consulta: ficha sem Editar/Mover',await E(()=>document.querySelectorAll('#sheet .sh-head button').length),1);R('Sem erros',errs,[]);console.log(`\n${nok} ok, ${nfa} falha(s)`);await b.close();process.exit(nfa?1:0)}
R('Circulos do topo',await E(()=>[...document.querySelectorAll('.sb-rel-t')].map(x=>x.textContent)),['Etiquetas','Dashboard','Nova']);
R('+ grande some',await E(()=>document.querySelector('#fab').offsetParent===null&&document.querySelector('#fab').hidden));
const tabs=()=>E(()=>[...document.querySelectorAll('[data-btt]')].map(x=>x.textContent.replace(/\s+/g,' ').trim()));
R('Abas com contagem',await tabs(),['Aplicadas 43','Guardadas 0','Garantias 56']);
R('Primeira linha',await E(()=>document.querySelector('#bat-c [data-bat]').innerText.replace(/\s*\n\s*/g,'|')),'BAT-003|CB-06|G-26/06/25-A1-0033|sem data');
const al=await E(()=>{const a=__T().batAlertas();return [a.B.length,a.E.map(x=>x.nome+' '+x.n+'/'+x.q),a.n]});console.log('     alertas',JSON.stringify(al));
R('Alertas: 50 baterias (13 sem local + 37 sem data)',al[0],50);R('A mais primeiro; sem PQ, implemento, inativo',[al[1][0],al[1].some(x=>/^(PQ|RHD|CB-99)/.test(x)),al[1].some(x=>/^(CB-15|MT-01|CP-04|VL-05|ACCELO|TRATOR|MOTOR|ONIBUS)/.test(x))],['PRANCHA 4/2',false,false]);
R('Linha Alertas',await tx('[data-bav]'),'Alertas '+al[2]);
R('Descartadas 32 px, rola com a lista (item 119)',await E(()=>{const e=document.querySelector('[data-bdsc]'),r=e.getBoundingClientRect();return [Math.round(r.height),getComputedStyle(e).position,e.textContent]}),[32,'sticky','Descartadas0']);
R('Nada fora nem cortado (lista)',[await fora(),await cort()],[0,[]]);await foto('lista');
for(const [q,n] of [['bat5',['bat-005']],['BAT-12',['bat-012']],['cb06',['bat-003','bat-009']],['cb-6',[]],['1426 02 13903',['bat-044']],['onibus',['bat-005','bat-006']]]){await p.fill('#bat-q',q);await W(60);const r=await E(()=>[...document.querySelectorAll('#bat-c [data-bat]')].map(x=>x.dataset.bat));R('Busca '+q,n.length?n.every(x=>r.includes(x))&&r[0]===n[0]:true);}
await p.fill('#bat-q','bat1');await W(60);R('Busca acha sem local em "Outras"',[await E(()=>[...document.querySelectorAll('#bat-c .lbl')].map(x=>x.textContent)),await E(()=>document.querySelector('#bat-c [data-bat]').dataset.bat)],[['Outras 1'],'bat-001']);await foto('busca');
await E(()=>__db.doc('config/compras').set({itens:[]}));await W();R('Dado novo nao tira o foco nem o texto',await E(()=>[document.activeElement.id,document.querySelector('#bat-q').value]),['bat-q','bat1']);
await p.fill('#bat-q','');await p.click('[data-btt="gar"]');await W();
R('Garantias: a que vence primeiro; 3 vencidas',await E(()=>[document.querySelector('#bat-c [data-bat]').innerText.replace(/\s*\n\s*/g,'|'),document.querySelector('#bat-c .lbl').textContent]),['BAT-004|Sem local|G-02/09/25-A2-0011|11/02/2027|faltam 54 dias','Vencidas 3']);await foto('garantias');R('Nada fora nem cortado (garantias)',[await fora(),await cort()],[0,[]]);
await p.click('[data-a="bat-dash"]');await W();R('Dashboard: cartoes sem os que nao tem dados',await E(()=>[...document.querySelectorAll('#app .fset h3')].map(x=>x.textContent)),['Resumo','Idade pela compra','Mais tempo em uso','Equipamentos ha mais tempo sem troca','Aplicadas por marca','Compradas por ano']);
R('Mais tempo em uso',await E(()=>[...document.querySelectorAll('#app .fset')].find(f=>f.querySelector('h3').textContent==='Mais tempo em uso').querySelector('[data-bat]').innerText.replace(/\s*\n\s*/g,'|')),'CP-04|BAT-036|45/2503 1 0707|145 dias');await foto('dash');R('Nada fora (dash)',await fora(),0);
await p.click('[data-a="up"]');await W();R('Voltar volta a lista',await tx('.subbar h2'),'Baterias');await p.click('[data-btt="apl"]');await W();
// ---- alertas
await p.click('[data-bav]');await W();await foto('alertas1');R('Titulo',await tx('.subbar h2'),'Baterias › Alertas');R('Nada fora nem cortado (alertas)',[await fora(),await cort()],[0,[]]);
const linha=k=>`[data-bal="${k}"]`;
await p.locator(linha('b:bat-049')).scrollIntoViewIfNeeded();const y0=await E(()=>document.querySelector('#scroller').scrollTop);await p.click(linha('b:bat-049'));await W();R('Abre ali, sem pular',Math.abs(await E(()=>document.querySelector('#scroller').scrollTop)-y0)<3);
await p.click('[data-bas="data"]');await W(60);R('Sem data avisa',await tx('#ba-e'),'Informe a data.');
await p.fill('#ba-d','2026-11-01');await E(()=>__db.doc('config/compras').set({itens:[]}));await W();R('Dado novo nao apaga o que foi digitado',await E(()=>document.querySelector('#ba-d').value),'2026-11-01');
await p.click('[data-bas="data"]');await W(400);R('Data salva, linha some',[(await doc('bat-049')).perc,await E(()=>!!document.querySelector('[data-bal="b:bat-049"]'))],[[{eq:'PC-05',loc:'PC-05',de:'2026-11-01',ate:''}],false]);
await p.click(linha('b:bat-001'));await W();await p.click('#ba-p [data-v="apl"]');await esc('#ba-eq','cb 3');await p.fill('#ba-eq','cb03');await p.keyboard.press('Tab');await W(80);
R('TAG digitada vira a do app e avisa completo',[await E(()=>document.querySelector('#ba-eq').value),await tx('#ba-a')],['CB-03','CB-03 ja tem 2 baterias.']);await foto('alerta-local');
await p.fill('#ba-eq','CB-01');await p.keyboard.press('Tab');await p.fill('#ba-d','2026-12-01');await p.click('[data-bas="local"]');await W(400);R('Sem local resolvida',[(await doc('bat-001')).sit,(await doc('bat-001')).perc[0].loc],['apl','CB-01']);
await p.click(linha('e:CB-01'));await W();R('Falta 1 bateria',await tx(linha('e:CB-01')+' .pill'),'Falta 1 bateria');await p.locator('.bat-ab').scrollIntoViewIfNeeded();await foto('alerta-eq');
await p.fill('#ba-b','BAT-003');await p.keyboard.press('Tab');await p.click('[data-bas="inst"]');await W(60);R('Aplicada em outro nao entra por aqui',/^So entra bateria guardada/.test(await tx('#ba-e')));
await p.fill('#ba-b','BAT-002');await p.keyboard.press('Tab');await p.click('[data-bas="inst"]');await W(400);R('Instalada; equipamento some',[(await doc('bat-002')).perc[0].eq,await E(()=>!!document.querySelector('[data-bal="e:CB-01"]'))],['CB-01',false]);
await p.click(linha('e:PC-07'));await W();await p.click('.bat-ab [data-d="-1"]');await p.click('[data-bas="qtd"]');await W(400);R('Quantidade no equipamento',await E(()=>__store['equipamentos/PC-07'].batQtd),1);
await p.click(linha('l:PRANCHA'));await W();await p.locator('.bat-ab').scrollIntoViewIfNeeded();R('A mais lista com Mover',await E(()=>document.querySelectorAll('[data-bam]').length),4);await foto('alerta-mais');
await p.click('.bat-ab [data-d="1"]');await p.click('.bat-ab [data-d="1"]');await p.click('[data-bas="qtd"]');await W(400);R('Quantidade do local digitado',await E(()=>[__store['config/baterias'].locais,!!document.querySelector('[data-bal="l:PRANCHA"]')]),[{PRANCHA:4},false]);
await p.click('[data-a="up"]');await W();
// ---- ficha e mover
await p.click('[data-bat="bat-051"]');await W();R('Ficha',await E(()=>[document.querySelector('#sheet h2').textContent,document.querySelector('.bt-top').innerText.replace(/\s*\n\s*/g,'|'),[...document.querySelectorAll('#sheet .sh-head button')].map(x=>x.textContent.trim())]),['BAT-051','Esta em|CB-03|Tempo de uso|39 dias',['','Editar','Mover']]);await foto('ficha');R('Nada fora (ficha)',await fora('#sheet'),0);
await p.click('[data-bm]');await W();R('Motivo escondido antes de escolher',await E(()=>document.querySelector('#bt-mt').hidden),false);
await p.click('#bt-p [data-v="apl"]');await esc('#bt-eq','PC-03');R('Pergunta qual sai',await tx('#bt-tr h3'),'PC-03 ja tem 2. Sai alguma?');
await p.click('#sheet .hd-pri');await W(80);R('Exige resposta',await tx('#bt-e'),'Responda qual sai de PC-03.');await p.click('[data-sai="bat-044"]');await p.click('#bt-sp [data-v="dsc"]');await W(80);R('Descartar na garantia avisa',await tx('#bt-gv .bt-av'),'BAT-044 ainda esta na garantia, ate 19/10/2027');
await p.click('#sheet .hd-pri');await W(80);R('Motivo obrigatorio',await tx('#bt-e'),'Informe o motivo da troca.');await p.click('#bt-mot');await W(80);R('Lista de motivos',await E(()=>[...document.querySelectorAll('#bt-mt .bcb-l button')].map(x=>x.textContent)),['Acidente','Defeito','Fim de vida','Garantia','Rodizio']);await alto('mover',1300);
await p.fill('#bt-mot','Teste novo');await p.keyboard.press('Tab');await p.fill('#bt-d','2026-11-01');await p.click('#sheet .hd-pri');await W(80);R('Data antes da aplicacao',await tx('#bt-e'),'Ela foi aplicada em 10/11/2026. Use uma data depois.');
await p.fill('#bt-d','2026-12-19');await p.fill('#bt-h','1234.5');await p.click('#sheet .hd-pri');await W(500);
{const a=await doc('bat-051'),c=await doc('bat-044');R('Movida',[a.sit,a.perc],['apl',[{eq:'CB-03',loc:'CB-03',de:'2026-11-10',ate:'2026-12-19',mot:'Teste novo',hmf:1234.5},{eq:'PC-03',loc:'PC-03',de:'2026-12-19',ate:'',hm:1234.5}]]);R('A que saiu foi descartada',[c.sit,c.dsc,c.perc[0].ate],['dsc',{data:'2026-12-19',mot:'Teste novo'},'2026-12-19'])}
R('Volta a ficha atualizada',await E(()=>document.querySelector('.bt-top').innerText.replace(/\s*\n\s*/g,'|')),'Esta em|PC-03|Tempo de uso|39 dias');await foto('ficha2');
await p.click('[data-bm]');await W();await p.click('#bt-p [data-v="grd"]');await p.click('#bt-mot');await W(80);R('Motivo digitado entrou na lista',await E(()=>[...document.querySelectorAll('#bt-mt .bcb-l button')].map(x=>x.textContent).includes('Teste novo')));await E(()=>__T().closeSheet());await W();
await p.click('[data-bdsc]');await W();R('Tela Descartadas',[await tx('.subbar h2'),await E(()=>document.querySelectorAll('#app [data-bat]').length)],['Baterias › Descartadas',1]);await foto('descartadas');await p.click('[data-a="up"]');await W();
await p.click('[data-btt="gar"]');await W();R('Descartada fora das Garantias',/55$/.test((await tabs())[2]));await p.fill('#bat-q','bat44');await W(80);R('Descartada aparece se pesquisada',await E(()=>document.querySelector('#bat-c [data-bat]').dataset.bat),'bat-044');await p.fill('#bat-q','');await p.click('[data-btt="apl"]');await W();
// mover de guardada/instalacao sem saida: motivo nao aparece
await E(()=>__T().batMover('bat-004'));await W();await esc('#bt-eq','CB-08X');R('Instalacao sem saida: sem motivo',await E(()=>document.querySelector('#bt-mt').hidden&&document.querySelector('#bt-tr').hidden));await E(()=>__T().closeSheet());await W();
// ---- nova
await p.click('[data-a="bat-nova"]');await W();await p.click('#sheet .hd-pri');await W(80);R('Serie obrigatoria',await tx('#bt-e'),'Informe a serie.');
await p.fill('#bt-serie','g 290125c10463');await W(80);await p.fill('#bt-serie','G-29/11/25 B1 0463');await W(80);R('Serie repetida avisa ao digitar',await tx('#bt-dup'),'Ja cadastrada: BAT-012 · CB-03');
await p.fill('#bt-serie','G-18/02/26-C1-0931');await W(80);R('Marca Moura pela serie',await E(()=>[document.querySelector('#bt-marca').value,document.querySelector('#bt-dup').hidden]),['Moura',true]);
await p.fill('#bt-serie','14/26 02 99999');await W(60);R('Marca Heliar pela serie',await E(()=>document.querySelector('#bt-marca').value),'Heliar');await p.fill('#bt-marca','Zetta');await p.keyboard.press('Tab');await p.fill('#bt-serie','G-18/02/26-C1-0931');await W(60);R('Marca corrigida a mao fica',await E(()=>document.querySelector('#bt-marca').value),'Zetta');
await p.click('#bt-forn');await W(80);R('Fornecedores',await E(()=>[...document.querySelectorAll('.bcb-l:not([hidden]) button')].map(x=>x.textContent)),['Baterias Rainha','Fotbras Autopecas','Posto Mais','Radar Auto Center']);await alto('nova',1250);
await p.fill('#bt-forn','Loja do Ze');await p.keyboard.press('Tab');await p.fill('#bt-amp','150');await p.fill('#bt-gar','15');R('Nada fora (nova)',await fora('#sheet'),0);
await W(500);R('Rascunho guardado',await E(()=>{const k=Object.keys(localStorage).find(k=>/cadRasc/.test(k));return JSON.parse(localStorage[k]).x.campos['bt-forn']}),'Loja do Ze');
await p.reload();await p.waitForTimeout(2000);R('App fechado: volta no formulario preenchido',await E(()=>[document.querySelector('#sheet h2')?.textContent,document.querySelector('#bt-serie')?.value,document.querySelector('#bt-forn')?.value]),['Nova bateria','G-18/02/26-C1-0931','Loja do Ze']);
await p.click('#bt-p [data-v="apl"]');await esc('#bt-eq','cb06');R('Nova em equipamento completo pergunta',await tx('#bt-tr h3'),'CB-06 ja tem 2. Sai alguma?');await p.click('[data-sai=""]');await W(60);R('Nenhuma: sem motivo',await E(()=>document.querySelector('#bt-mt').hidden));
await E(()=>{window.__srv=false});await p.click('#sheet .hd-pri');await W(500);R('Sem internet: salva e espera o numero',[await tx('#sheet h2'),await tx('#sheet .sub')],['BAT-…','Recebe o numero ao conectar']);await E(()=>{window.__srv=true});await W(700);R('Numero entra sozinho',await tx('#sheet h2'),'BAT-059');
R('Sem motivo na instalacao; fornecedor digitado',await E(()=>{const k=Object.values(__store).find(x=>x.cod==='BAT-059');return [k.perc.length,k.perc[0].mot??null,k.forn,k.marca,k.serie]}),[1,null,'Loja do Ze','Zetta','G-18/02/26-C1-0931']);
await p.click('[data-be]');await W();R('Com percurso nao exclui',await E(()=>!document.querySelector('#bt-del')));await p.fill('#bt-d','2026-12-10');await p.click('#sheet .hd-pri');await W(400);R('Editar corrige a data',await E(()=>document.querySelector('.bt-top').innerText.split('\n').pop()),'9 dias');
await E(()=>__T().closeSheet());await E(()=>__T().formBat('bat-007'));await W();await p.fill('#bt-modelo','M1');await p.click('#sheet .hd-pri');await W(400);R('Editar sem local nao inventa local',[(await doc('bat-007')).sit,(await doc('bat-007')).modelo],['','M1']);
await E(()=>{__T().closeSheet();__T().formBat('bat-008')});await W();await p.click('#bt-del');await p.click('#bt-cf [data-yes]');await W(400);R('Excluir so com confirmacao',await doc('bat-008')??null,null);
// ---- equipamento
await E(()=>__T().openEq('PC-03'));await W();await p.evaluate(()=>[...document.querySelectorAll('[data-lx]')].find(x=>/Baterias/.test(x.textContent)).click());R('Ficha do equipamento',await E(()=>{const L=[...document.querySelectorAll('#sheet .lbl-x')].map(x=>x.textContent.replace(/\s+/g,' ').trim());const i=L.findIndex(x=>/^Oleos e filtros/.test(x));return [L[i+1],document.querySelectorAll('#sheet [data-bat]').length]}),['Baterias 2 de 2',2]);await p.evaluate(()=>[...document.querySelectorAll('[data-lx]')].find(x=>/Baterias/.test(x.textContent)).scrollIntoView());await foto('ficha-eq');
await p.click('#sheet [data-bat]');await W();R('Toca abre a ficha da bateria',/^BAT-/.test(await tx('#sheet h2')));await E(()=>__T().closeSheet());
await E(()=>__T().formEq('CB-06'));await W();R('Campo Baterias',await E(()=>document.querySelector('#e-bat').value),'2');await p.click('.bt-qe [data-d="1"]');await p.locator('.bt-qe').scrollIntoViewIfNeeded();await foto('edit-eq');await p.click('#sheet .hd-pri');await W(500);R('Grava a quantidade',await E(()=>__store['equipamentos/CB-06'].batQtd),3);await E(()=>__T().closeSheet());
await E(()=>__T().formEq());await W();await p.fill('#e-codigo','VL-77');await p.selectOption('#e-tipo','Veiculo leve');R('Equipamento novo VL: 1',await E(()=>document.querySelector('#e-bat').value),'1');await E(()=>__T().closeSheet());
// ---- leitor
R('Leitor do app abre a ficha',await E(()=>{const el=document.createElement('div');el.innerHTML='<div class="rdr-fr"></div><div class="rdr-st"></div><div class="rdr-r"></div><div class="rdr-a"></div>';__T().setRD({el,mode:'item',use:()=>{}});__T().rdShow('BAT-012','QR code');return document.querySelector('#sheet h2').textContent}),'BAT-012');await E(()=>__T().closeSheet());
// ---- etiquetas (item 120: fila propria; o resto em item120.js)
if(qrjs){await E(()=>{__T().S.focus='bat';__T().S.batV='';__T().render()});await p.click('[data-a="bat-etq"]');await W(600);R('Etiquetas: fila vazia, sem Proximas',[await tx('#be-f .empty'),await E(()=>!/Proximas/.test(document.querySelector('#sheet').innerText))],['Fila vazia. Busque abaixo para adicionar.',true]);
 await p.fill('#be-q','cb-03');await W();await p.click('[data-bea="bat-012"]');await W(300);await p.fill('#be-q','cb-06');await W();await p.click('[data-bea="bat-003"]');await W(300);R('So as da fila',await E(()=>[...document.querySelectorAll('#be-p svg text')].map(x=>x.textContent)),['BAT-003','BAT-012']);await foto('etq2');
 fs.writeFileSync(OUT+'/folha.svg',await E(()=>document.querySelector('#be-p svg').outerHTML));
 await E(()=>{window.print=()=>{window.__pr=document.querySelectorAll('#prt .etq-pg').length}});await p.click('#be-go');await W(300);R('Imprimir',await E(()=>window.__pr),1)}
R('Sem erros de JavaScript',errs,[]);console.log(`\n${nok} ok, ${nfa} falha(s)`);await b.close();process.exit(nfa?1:0)})().catch(e=>{console.error(e);process.exit(1)});
