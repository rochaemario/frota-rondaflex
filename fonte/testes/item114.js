// Item 114: cadastro de item em blocos, "Equivalente de" (novo e editar) e tela "Item cadastrado" (etiqueta, Concluir, Proximo cadastro).
// Uso: node item114.js [frota.html] [largura]  (padrao /home/claude/frota.html, 390)
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
html=html.replace('const OS_ON=true;','window.__T=()=>({S,NAV,formStock,formMov,goBack,closeSheet,eqvGrupo,stById,abreCard,setAjuste});const OS_ON=true;');
const I=(cat,ref,alm,desc,marca,qtd,x)=>({cat,ref,alm,desc,marca,tipo:cat==='LUB'?'oleo':'filtro',un:cat==='LUB'?'L':'un',minimo:0,qtd,...x});
const P=(a,b)=>({a,b,status:'eq',item:true});
const seed={
 'equipamentos/PC-07':{codigo:'PC-07',tipo:'Pa carregadeira',marca:'Cat',modelo:'966L',status:'ativo',horimetro:100,itens:[]},
 'estoque/A':I('FIL','LF3000','FIL-0001','Filtro do oleo','Fleetguard',4),
 'estoque/B':I('FIL','P55-3000','FIL-0002','Filtro do oleo','Donaldson',0),
 'estoque/C':I('FIL','WIX51','FIL-0003','Filtro do oleo do motor diesel com nome bem comprido','Wix',2),
 'estoque/D':I('FIL','1R-1808','FIL-0004','Filtro do oleo','Cat',7),
 'estoque/E':I('FIL','1R-1808','FIL-0005','Filtro do oleo','Tecfil',1),
 'estoque/F':I('FIL','AF25','FIL-0006','Filtro de ar','Fleetguard',1),
 'config/categorias':{},'config/equivalencias':{pares:[P('FIL-0001','FIL-0002'),{a:'x1',b:'y1',status:'dif'}]},'config/etiquetas':{itens:[]}};
const page=`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.__srv=true;
let sq=100;setInterval(()=>{if(window.__srv)Object.entries(__store).forEach(([p,d])=>{if(/^estoque\\//.test(p)&&!d.alm&&d.cat)__db.doc(p).update({alm:d.cat+'-'+String(++sq).padStart(4,'0')})})},300);
window.claude={use:async n=>n==="db"?window.__db:n==="assets"?{upload:async()=>({id:'f1'}),delete:async()=>{}}:null};window.__frotaEu={uid:'adm',papel:'admin',nome:'Mario'}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,exp)=>{const ok=exp===undefined?v===true:JSON.stringify(v)===JSON.stringify(exp);ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(72),JSON.stringify(v)+(ok?'':'  esperado '+JSON.stringify(exp)))};
const OUT='/tmp/t114';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});await ctx.route('**/*',r=>r.request().url().startsWith('http://app.test')?r.fulfill({contentType:'text/html',body:page}):r.abort());
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://app.test/');await p.waitForTimeout(1500);
const W=t=>p.waitForTimeout(t||300),E=f=>p.evaluate(f),foto=n=>p.screenshot({path:`${OUT}/${n}-${WD}.png`});
const alto=async n=>{await p.setViewportSize({width:WD,height:1500});await W(200);await foto(n);await p.setViewportSize({width:WD,height:844});await W(150);await E(()=>document.body.classList.remove('kb'))};
const fora=()=>E(()=>[...document.querySelectorAll('#sheet *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)}).length);
const tx=s=>p.evaluate(s=>{const e=document.querySelector(s);return e?e.textContent.trim():null},s);
const pega=async(t,id)=>{await p.fill('.eq114q',t);await W(350);await p.click(`[data-eqp="${id}"]`);await W(150)};
const grupo=id=>p.evaluate(i=>__T().eqvGrupo(__T().stById(i)).map(x=>x.id).sort(),id);
const idDe=ref=>p.evaluate(r=>Object.keys(__store).filter(k=>__store[k].ref===r).map(k=>k.split('/')[1])[0],ref);
// ---- novo
await E(()=>__T().formStock());await W();await p.fill('#s-idq','NOVO-1');await W(100);await p.click('#s-go');await W();
R('Titulo "Novo item"',await tx('#sheet h2'),'Novo item');
R('Blocos na ordem',await E(()=>[...document.querySelectorAll('#fs>.fset>h3')].map(x=>x.firstChild.textContent)),['Item','Estoque','Equivalente de','Encaixe de fabrica','Fotos']);
const campos=()=>E(()=>[...document.querySelectorAll('#fs>.fset:nth-child(-n+2) label.f')].filter(x=>x.offsetParent).map(x=>x.firstChild.textContent.trim()));
R('Campos na ordem',await campos(),['Categoria','Referencia','Marca','Descricao','Descricao do fabricante','Aplicacao','Unidade','Saldo atual','Minimo','Local']);
const geo=()=>E(()=>{const g=s=>{const r=document.querySelector(s).getBoundingClientRect();return [Math.round(r.top),Math.round(r.height),Math.round(r.width)]},h=['cat','ref','marca','desc','dfab','aplic','un','qtd','min','local'].map(k=>g('#s-'+k));return {alt:[...new Set(h.map(x=>x[1]))].length,refMarca:h[1][0]===h[2][0],tres:h[6][0]===h[7][0]&&h[7][0]===h[8][0],cat:h[0][2]===h[3][2]}});
R('Mesma altura; Referencia|Marca e os 3 do estoque na mesma linha',await geo(),{alt:1,refMarca:true,tres:true,cat:true});
R('Fotos "0 de 3", botao sem contagem',[await tx('#s-phn'),await tx('[data-pa]')],['0 de 3','Adicionar foto']);
R('Busca nao rouba o foco da Descricao',await E(()=>document.activeElement.id),'s-desc');
await p.selectOption('#s-cat','LUB');await W(100);
R('Oleo: Tipo logo apos Categoria',(await campos()).slice(0,4),['Categoria','Tipo','Referencia','Marca']);
await p.selectOption('#s-tipo','Aditivo');await W(100);R('Aditivo: Tipo e Subcategoria',(await campos()).slice(0,5),['Categoria','Tipo','Subcategoria','Referencia','Marca']);R('Aditivo: nada fora da tela',await fora(),0);await foto('aditivo');
await p.selectOption('#s-cat','FIL');
// categoria de nome longo
await E(()=>{const o=document.querySelector('#s-cat').selectedOptions[0];o.dataset.t=o.textContent;o.textContent='Filtros e elementos filtrantes'});
R('Categoria de nome longo cabe',await E(()=>{const s=document.querySelector('#s-cat'),c=document.createElement('canvas').getContext('2d');c.font=getComputedStyle(s).font;return c.measureText(s.selectedOptions[0].textContent).width<s.clientWidth-44}));
await E(()=>{const o=document.querySelector('#s-cat').selectedOptions[0];o.textContent=o.dataset.t});
await p.fill('#s-desc','Filtro novo');await p.fill('#s-marca','Cat');await p.fill('#s-qtd','3');await p.fill('#s-local','A1');
await pega('lf3000','A');
R('Escolhido com Tirar; grupo "ja do grupo"',await E(()=>[...document.querySelectorAll('#s-eql [data-eqw]')].map(x=>x.dataset.eqw+':'+x.querySelector('.btn,.g114t').textContent)),['A:Tirar','B:ja do grupo']);
R('Faixa amarela',await tx('#s-eqav'),'Ao salvar, este item fica equivalente de FIL-0001 e FIL-0002');
await p.fill('.eq114q','filtro');await W(350);R('Busca nao repete quem ja esta',await E(()=>[...document.querySelectorAll('[data-eqp]')].map(x=>x.dataset.eqp).sort()),['C','D','E','F']);await p.fill('.eq114q','');
await p.fill('#s-encq','PC-07');await W(150);await p.click('[data-encadd]');
R('Nada fora da tela ('+WD+')',await fora(),0);await alto('novo');
R('Nada gravado antes do Salvar',await E(()=>__store['config/equivalencias'].pares.length),2);
// rascunho com equivalente
await W(500);R('Rascunho guarda o equivalente',await E(()=>{const k=Object.keys(localStorage).find(k=>/cadRasc/.test(k));return JSON.parse(localStorage[k]).x.eqA}),['A']);
await E(()=>{window.__srv=false});await p.click('#sheet .hd-pri');await W(500);
R('Abre "Item cadastrado", sem o voltar',[await tx('#sheet h2'),await E(()=>document.querySelector('#sheet [data-back]').offsetParent===null)],['Item cadastrado',true]);
R('Sem internet: codigo pendente, etiqueta espera',[await tx('#sf-alm'),await E(()=>document.querySelector('#sf-et').disabled)],['Cod. pendente',true]);
await E(()=>{window.__srv=true});await W(1200);
R('Codigo entra sozinho',[await tx('#sf-alm'),await tx('#sheet .sh-head .sub'),await E(()=>document.querySelector('#sf-et').disabled)],['FIL-0101','FIL-0101',false]);
R('Confira',await E(()=>[...document.querySelectorAll('#sheet .spec')][0].innerText.replace(/\s*\n+\s*/g,'|')),'Nome|Filtro novo|Codigo almoxarifado|FIL-0101|Referencia|NOVO-1|Marca|Cat|Categoria|Filtros|Unidade|un|Minimo|2|Local|A1|Encaixe|PC-07');
R('Equivalentes com saldo',await E(()=>[...document.querySelectorAll('#sheet .eqv-r>b')].map(x=>x.textContent+x.className.replace('num ',' '))),['4 un eqv-ok','0 un eqv-z']);
const n1=await idDe('NOVO-1');R('Ligado aos dois, nos dois sentidos',[await grupo(n1),await grupo('B')],[['A','B'],['A',n1].sort()]);
R('Par "diferente" continua',await E(()=>__store['config/equivalencias'].pares.some(x=>x.status==='dif')));
await p.click('.et114 [data-d="1"]');await p.click('.et114 [data-d="1"]');await p.click('#sf-et');await W(300);
R('Etiqueta 3 na fila',[await tx('#sf-et'),await E(()=>__store['config/etiquetas'].itens.map(x=>x.q))],['✓ 3 na fila',[3]]);
R('Nada fora da tela (concluido)',await fora(),0);await p.waitForTimeout(3500);await alto('feito');
await p.click('.et114 [data-d="-1"]');await W(200);R('Ajustar a quantidade acerta a fila',[await tx('#sf-et'),await E(()=>__store['config/etiquetas'].itens.map(x=>x.q))],['✓ 2 na fila',[2]]);
// ---- proximo cadastro 2x
for(const ref of ['NOVO-2','NOVO-3']){await p.click('#sf-px');await W();R('Proximo cadastro abre em branco',[await tx('#sheet h2'),await E(()=>document.querySelector('#s-idq').value),await E(()=>__T().NAV.length)],['Novo item','',1]);
  await p.fill('#s-idq',ref);await W(100);await p.click('#s-go');await W();R('Equivalentes limpos',await E(()=>document.querySelector('#s-eql').hidden&&document.querySelector('#s-eqav').hidden));
  await p.fill('#s-desc','Item '+ref);await p.fill('#s-marca','X');await p.click('#sheet .hd-pri');await W(800);R('Item cadastrado de novo',await E(()=>document.querySelector('#sheet h2').textContent+'|'+!!document.querySelector('#sheet .eqv-r')),'Item cadastrado|false')}
await p.click('#sf-ok');await W();R('Concluir volta ao Estoque',await E(()=>[document.querySelector('#scrim').hidden,__T().S.focus]),[true,'estoque']);
// ---- editar: adicionar e tirar
await E(()=>__T().formStock('A'));await W();R('Titulo Editar item + codigo',[await tx('#sheet h2'),await tx('#sheet .sub')],['Editar item','FIL-0001 · LF3000']);
R('Lista os equivalentes atuais',await E(()=>[...document.querySelectorAll('#s-eql [data-eqt]')].length),2);
await p.click('#s-eqad');await W(100);await pega('1R1808','D');
R('Mesma referencia do escolhido vem junto',await E(()=>[...document.querySelectorAll('#s-eql [data-eqw]')].filter(x=>/ja do grupo/.test(x.textContent)).map(x=>x.dataset.eqw)),['E']);
await p.click('#s-eql [data-eqt="B"]');await W(100);R('Confirmacao na propria linha',await tx('#s-eql [data-eqw="B"] .confirm span'),'Tirar FIL-0002? O plano deixa de aceitar um pelo outro.');
R('Nada fora da tela (editar)',await fora(),0);await alto('editar');
await p.click('#s-eql .confirm [data-no]');R('Cancelar mantem',await E(()=>!!document.querySelector('#s-eql [data-eqw="B"]')));
await p.click('#s-eql [data-eqt="B"]');await p.click('#s-eql .confirm [data-yes]');await W(100);R('Tirar nao grava antes do Salvar',await grupo('B'),['A',n1].sort());
await p.click('#sheet .hd-pri');await W(700);R('Salvo: saiu o B, entraram D e E, ficou o novo',await grupo('A'),['D','E',n1].sort());R('B sozinho',await grupo('B'),[]);
R('Editar nao abre "Item cadastrado"',await E(()=>!document.querySelector('#sf-px')));
// tirar D leva junto a mesma referencia E
await E(()=>__T().formStock('A'));await W();await p.click('#s-eql [data-eqt="D"]');R('Tirar leva junto a mesma referencia',await tx('#s-eql .confirm span'),'Tirar FIL-0004 e FIL-0005? O plano deixa de aceitar um pelo outro.');await p.click('#s-eql .confirm [data-yes]');await p.click('#sheet .hd-pri');await W(700);R('Sairam os dois',await grupo('A'),[n1]);
R('D e E continuam ligados (mesma referencia)',await grupo('D'),['E']);
await E(()=>__T().formStock('D'));await W();R('Mesma referencia: sem Tirar',await E(()=>[...document.querySelectorAll('#s-eql .g114t')].map(x=>x.textContent)),['mesma referencia']);
await E(()=>__T().closeSheet());
// trocar a referencia do item novo nao perde a ligacao
await p.evaluate(i=>__T().formStock(i),n1);await W();await p.fill('#s-ref','OUTRA-9');await p.click('#sheet .hd-pri');await W(700);R('Trocar a referencia mantem o equivalente',await grupo(n1),['A']);
// salvar sem mexer nao muda equivalencias
const antes=await E(()=>JSON.stringify(__store['config/equivalencias']));await E(()=>__T().formStock('A'));await W();await p.click('#sheet .hd-pri');await W(500);R('Salvar sem mexer: equivalencias iguais',await E(()=>JSON.stringify(__store['config/equivalencias']))===antes);
// trava de mesma referencia e marca; atalho; mangueira
await E(()=>__T().formStock());await W();await p.fill('#s-idq','LF3000');await W(100);await p.click('#s-go');await W();await p.fill('#s-desc','x');await p.fill('#s-marca','fleetguard');await p.click('#sheet .hd-pri');await W(300);R('Mesma referencia + marca bloqueia',/Ja existe FIL-0001/.test(await tx('#s-rfbox')));
await E(()=>{__T().closeSheet();window.__cb=0;__T().formStock(null,{ref:'ATL-1'},async()=>{window.__cb++})});await W();R('Atalho: sem Equivalente de',await E(()=>!document.querySelector('#s-eqb')));await p.fill('#s-desc','Atalho');await p.fill('#s-marca','X');await p.click('#sheet .hd-pri');await W(600);R('Atalho: volta sem a tela nova',await E(()=>[window.__cb,!document.querySelector('#sf-px')]),[1,true]);
await E(()=>{__T().closeSheet();__T().formStock()});await W();await p.click('#s-sr');await W();R('Mangueira sem referencia: sem Equivalente de',await E(()=>!document.querySelector('#s-eqb')));await p.fill('#s-desc','Mangueira do cilindro');await p.fill('#s-marca','Oficina');await p.click('#sheet .hd-pri');await W(1200);R('Mangueira salva com codigo',/^MAN-/.test(await tx('#sf-alm')));
await E(()=>__T().goBack());await W();R('Voltar do celular fecha a tela',await E(()=>document.querySelector('#scrim').hidden));
// ficha do item igual
await E(()=>__T().formMov('A'));await W();R('Ficha do item sem novidade',await E(()=>!document.querySelector('#sf-px,#sf-et,.et114')));
R('Sem erros de JavaScript',errs,[]);
console.log(`\n${nok} ok, ${nfa} falha(s)`);await b.close();process.exit(nfa?1:0)})().catch(e=>{console.error(e);process.exit(1)});
