// Item 100: Compartimento no plano + Importar plano por planilha (claude/plano-pc07.csv) + kits sugeridos + desfazer.
// Uso: node item100.js [frota.html] [largura]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');const WD=Number(process.argv[3])||390;
const CSV=__dirname+'/plano-pc07.csv',RUIM='/tmp/t100/ruim.csv';
fs.mkdirSync('/tmp/t100',{recursive:true});
fs.writeFileSync(RUIM,'TAG;Compartimento;Codigo;Descricao;Marca;Qtd;Unidade;Intervalo;Equivalente de\nXX-99;Motor;111;FILTRO X;CAT;1;un;250;\nPC-07;Motor;500-0483;FILTRO DO MOTOR;CAT;1;un;250;\nPC-07;Motor;500-0483;FILTRO DO MOTOR;CAT;1;un;250;\nPC-07;Motor;222;FILTRO Y;CAT;;un;250;\nPC-07;Motor;333;FILTRO Z;CAT;1;un;abc;\nPC-07;Motor;;OLEO 10W30;;5;L;250;\nPC-07;Hidraulico;;OLEO 15W40;;10;L;500;\n');
html=html.replace('const OS_ON=true;','window.__T=()=>({S,eqById,formEq,formTroca,iplAbrir,NAV,itNome,stById});const OS_ON=true;');
const seed={'config/mecanicos':{lista:[]},'config/equivalencias':{pares:[]},
 'estoque/o1':{desc:'OLEO 15W-40',ref:'15W40',codigo:'',alm:'LUB-0001',marca:'Lubrax',qtd:200,un:'L',tipo:'oleo',cat:'LUB'},
 'estoque/o2':{desc:'OLEO SAE 50',ref:'SAE50',codigo:'',alm:'LUB-0002',marca:'Lubrax',qtd:100,un:'L',tipo:'oleo',cat:'LUB'},
 'estoque/o3':{desc:'LIQUIDO DE ARREFECIMENTO CAT ELC',ref:'ELC',codigo:'',alm:'LUB-0003',marca:'CAT',qtd:80,un:'L',tipo:'Fluido',cat:'LUB'},
 'estoque/f1':{desc:'FILTRO DO MOTOR',ref:'500-0483',codigo:'',alm:'FIL-0001',marca:'CAT',qtd:3,un:'un',tipo:'filtro',cat:'FIL'},
 'estoque/kL':{kit:true,tipo:'kit',codigo:'KIT-L120F-MAO',desc:'KIT-L120F-MAO',kTipo:'PC',kMarca:'Volvo',kModelo:'L120F',kRot:'1000H',kIv:'',qtd:0,minimo:0,un:'kit',comps:[{id:'f1',qtd:1},{id:'f2',qtd:1}],encaixe:[]},
 'estoque/f2':{desc:'FILTRO RACOR',ref:'5000481',codigo:'',alm:'FIL-0002',marca:'CAT',qtd:2,un:'un',tipo:'filtro',cat:'FIL'},
 'equipamentos/PC-07':{codigo:'PC-07',tipo:'Pa carregadeira',marca:'Caterpillar',modelo:'966L',serie:'CAT0966LJRS02224',status:'ativo',intervaloPrev:250,horimetro:5000,horimetroData:'2026-12-10',
   itens:[{pid:'a1',desc:'FILTRO DO MOTOR',tipo:'filtro',espec:'500-0483',estoqueId:'f1',qtd:1,un:'un',ivSel:500,ultimaH:4800,ultimaData:'2026-11-20',proxH:''}]}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(66),JSON.stringify(v))};const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const ctx=await b.newContext({viewport:{width:WD,height:844},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page({uid:'adm',papel:'admin',nome:'Mario'})}));await p.goto('http://app.test/');await p.waitForTimeout(1600);
const W=ms=>p.waitForTimeout(ms||400);
const store=()=>p.evaluate(()=>JSON.parse(JSON.stringify(window.__store)));
const itens=()=>p.evaluate(()=>JSON.parse(JSON.stringify(window.__store['equipamentos/PC-07'].itens)));
const fit=async nm=>{const f=await p.evaluate(()=>{const b=document.querySelector('#sheet .sh-body');return b.scrollWidth<=b.clientWidth+1});R(`Nada sai da tela: ${nm} (${WD} px)`,f,f)};
/* ---------- (b) importar: planilha com erros ---------- */
const abreArq=async f=>{await p.evaluate(()=>{__T().NAV.length=0;__T().iplAbrir()});await W(500);const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.evaluate(()=>document.querySelector('#ipl-esc').click())]);await fc.setFiles(f);await W(900)};
const linhas=()=>p.evaluate(()=>[...document.querySelectorAll('#ipl-rows [data-ir]')].map(r=>({i:Number(r.dataset.ir),c:r.classList.contains('er')?'er':r.classList.contains('av')?'av':'ok',t:r.querySelector('.ipl-h b').innerText,m:r.querySelector('.ipl-m').innerText,s:(r.querySelector('.ipl-s')||{}).innerText||''})));
await p.evaluate(async()=>{await __db.doc('estoque/o4').set({desc:'OLEO 15W40 MOBIL',ref:'15W-40',codigo:'',alm:'LUB-0004',marca:'Mobil',qtd:50,un:'L',tipo:'oleo',cat:'LUB'})});await W(500);
await abreArq(RUIM);let L=await linhas();
R('Vermelho: TAG inexistente',L[0],L[0].c==='er'&&/TAG nao encontrada/.test(L[0].m));
R('Vermelho: linha repetida (2a vez)',L[2],L[2].c==='er'&&/repetida/.test(L[2].m));
R('Vermelho: Qtd vazia / intervalo invalido',[L[3].m,L[4].m],L[3].c==='er'&&/Sem Qtd/.test(L[3].m)&&L[4].c==='er'&&/Intervalo invalido/.test(L[4].m));
R('Amarelo: oleo sem item no estoque pede Escolher',L[5],L[5].c==='av'&&/escolha/i.test(L[5].m)&&await p.evaluate(()=>!!document.querySelector('#ipl-rows [data-ir="5"] [data-iesc]')));
/* item 101: Escolher abre a lista visivel logo abaixo da busca, dentro da linha, ja com os candidatos */
R('Oleo com 2 itens no estoque pede Escolher',L[6].m,L[6].c==='av'&&/2 itens servem/.test(L[6].m));
await p.evaluate(()=>document.querySelector('#ipl-rows [data-ir="6"] [data-iesc]').click());await W(400);
await W(2500);/* espera o aviso sumir */await p.evaluate(()=>document.querySelector('#ipl-rows [data-ir="6"] .ipl-er').scrollIntoView({block:'center'}));await W(200);
const vis=await p.evaluate(()=>{const row=document.querySelector('#ipl-rows [data-ir="6"]'),q=row.querySelector('[data-iescq]'),l=row.querySelector('.ipl-er');const a=row.getBoundingClientRect(),b=q.getBoundingClientRect(),c=l.getBoundingClientRect();
  const it=[...l.querySelectorAll('[data-ipk]')];const f=it[0]&&it[0].getBoundingClientRect();const hit=f&&document.elementFromPoint(f.left+f.width/2,f.top+f.height/2);
  return {n:it.length,ids:it.map(x=>x.dataset.ipk).sort(),h:Math.round(c.height),abaixo:c.top>=b.bottom-1,dentro:c.left>=a.left-1&&c.right<=a.right+1&&c.bottom<=a.bottom+1,toca:!!hit&&l.contains(hit)}});
R('Escolher: lista visivel abaixo da busca, dentro da linha, com os 2 candidatos',vis,vis.n===2&&vis.ids.join()==='o1,o4'&&vis.h>40&&vis.abaixo&&vis.dentro&&vis.toca);
await p.screenshot({path:`/tmp/t100-esc-${WD}.png`});
await p.fill('#ipl-rows [data-ir="6"] [data-iescq]','mobil');await W(300);
R('Digitar filtra no mesmo lugar',await p.evaluate(()=>[...document.querySelectorAll('#ipl-rows [data-ir="6"] .ipl-er [data-ipk]')].map(x=>x.dataset.ipk)),await p.evaluate(()=>[...document.querySelectorAll('#ipl-rows [data-ir="6"] .ipl-er [data-ipk]')].map(x=>x.dataset.ipk).join()==='o4'));
await p.evaluate(()=>document.querySelector('#ipl-rows [data-ir="6"] .ipl-er [data-ipk="o4"]').click());await W(400);
L=await linhas();R('Escolher liga a linha e fecha a lista',L[6].m,/Liga a OLEO 15W40 MOBIL/.test(L[6].m)&&await p.evaluate(()=>!document.querySelector('#ipl-rows [data-ir="6"] .ipl-er')));
await p.screenshot({path:`/tmp/t100-ruim-${WD}.png`});
await p.evaluate(async()=>{await __db.doc('estoque/o4').delete()});await W(500);
/* ---------- (b) importar: planilha do PC-07 (21 linhas) ---------- */
await abreArq(CSV);L=await linhas();
R('21 linhas na conferencia',L.length,L.length===21);
const cor=L.map(x=>x.c).join(',');
R('Cores: 500-0481 (ja no estoque, 5000481) verde; o resto amarelo; nenhum vermelho',cor,L[9].c==='ok'&&L.filter(x=>x.c==='ok').length===1&&!L.some(x=>x.c==='er'));
R('500-0483 ja no plano: antes → depois (intervalo e compartimento) com Manter/Trocar',L[8].m,/Intervalo 500 h → 250 h/.test(L[8].m)&&/Compartimento nenhum → Motor/.test(L[8].m)&&await p.evaluate(()=>document.querySelectorAll('#ipl-rows [data-ir="8"] [data-idec]').length===2));
R('Sem cadastro: cadastra no estoque',L[0].m,/cadastra no estoque/i.test(L[0].m));
R('Equivalente de: cadastra e liga como equivalente de 337-5270',L[1].m,/equivalente de 337-5270/.test(L[1].m));
R('Oleos ligados pela descricao (15W-40, SAE 50, CAT ELC)',[L[15].m,L[16].m,L[17].m,L[20].m],/Liga a OLEO 15W-40/.test(L[15].m)&&/Liga a OLEO SAE 50/.test(L[16].m)&&/Liga a OLEO 15W-40/.test(L[17].m)&&/Liga a LIQUIDO DE ARREFECIMENTO CAT ELC/.test(L[20].m));
R('Sob avaliacao aceito (9G-5127)',L[14],L[14].c==='av'&&!/invalido/.test(L[14].m)&&/Sob avaliacao/.test(await p.evaluate(()=>document.querySelector('#ipl-rows [data-ir="14"] .ipl-q').innerText)));
await p.screenshot({path:`/tmp/t100-conf-${WD}.png`,fullPage:false});await fit('conferencia');
await p.evaluate(()=>document.querySelector('#ipl-rows [data-ir="8"]').scrollIntoView({block:'start'}));await W(200);await p.screenshot({path:`/tmp/t100-conf8-${WD}.png`});
await p.evaluate(()=>document.querySelector('#ipl-rows [data-ir="8"] [data-idec="t"]').click());await W(300);
R('Trocar marcado na linha do 500-0483',await p.evaluate(()=>document.querySelector('#ipl-rows [data-ir="8"] [data-idec="t"]').getAttribute('aria-pressed')),await p.evaluate(()=>document.querySelector('#ipl-rows [data-ir="8"] [data-idec="t"]').getAttribute('aria-pressed')==='true'));
await p.evaluate(()=>document.querySelector('#sheet .hd-pri').click());await W(300);
await p.evaluate(()=>document.querySelector('#ipl-ask [data-yes]').click());await W(1500);
let ST=await store();let I=await itens();
const novos=Object.entries(ST).filter(([k,v])=>k.startsWith('estoque/')&&!['estoque/o1','estoque/o2','estoque/o3','estoque/f1','estoque/f2'].includes(k)&&!v.kit);
R('13 itens cadastrados (marca CAT, saldo 0, sem codigo almoxarifado local)',novos.length,novos.length===13&&novos.every(([,v])=>v.marca==='CAT'&&v.qtd===0&&!v.alm));
const nv=r=>(novos.find(([,v])=>v.ref===r)||[])[1]||{};
R('Tipo/categoria pela descricao (filtro FIL, anel MEC)',[nv('337-5270').cat,nv('095-1678').cat,nv('369-7506').cat,nv('9G-5127').cat],nv('337-5270').cat==='FIL'&&nv('095-1678').cat==='MEC'&&nv('369-7506').cat==='MEC'&&nv('9G-5127').cat==='FIL');
R('Plano com 20 linhas (equivalente nao entra)',I.length,I.length===20);
const ol=I.filter(i=>i.estoqueId==='o1').map(i=>[i.comp,i.qtd,i.ivSel]).sort();
R('15W40 em 2 compartimentos (Hidraulico 164 L/3000 h; Motor 24,5 L/250 h)',ol,igual(ol,[['Hidraulico',164,3000],['Motor',24.5,250]]));
const sae=I.filter(i=>i.estoqueId==='o2').map(i=>i.comp).sort();R('SAE-50 na Transmissao e nos 2 eixos',sae,igual(sae,['Eixo dianteiro','Eixo traseiro','Transmissao']));
const a1=I.find(i=>i.pid==='a1');R('Linha antiga trocada (250 h, Motor) e mantem a ultima troca',a1&&[a1.ivSel,a1.comp,a1.ultimaH],a1&&a1.ivSel===250&&a1.comp==='Motor'&&a1.ultimaH===4800);
R('9G-5127 entra Sob avaliacao',I.find(i=>i.estoqueId===novos.find(([,v])=>v.ref==='9G-5127')[0].split('/')[1]).ivSel,I.some(i=>i.ivSel==='aval'));
R('Equivalencia 337-5270 x 571-5253 gravada',ST['config/equivalencias'].pares,ST['config/equivalencias'].pares.some(x=>[x.a,x.b].sort().join()===['337-5270','571-5253'].sort().join()));
const U=ST['config/importPlano'].ult;
const ks=U.kitSug.map(k=>[k.nome,k.comps.map(c=>(ST['estoque/'+c.id]||{}).ref+'x'+c.qtd).sort().join(' ')]);
/* item 102: kit de N h = todas as pecas que vencem nessa preventiva (intervalo divide N) */
const K250='290-2287x1 331-8108x1 500-0480x2 500-0483x1 5000481x1 577-1435x1',K1000=[K250,'095-1678x1 337-5270x1 346-8340x1 369-7506x1 436-3443x1'].join(' ').split(' ').sort().join(' '),K2000=[K1000,'376-1288x1 5K-1787x1'].join(' ').split(' ').sort().join(' ');
R('3 kits sugeridos: 250H; 1000H = 250H + 1000 h; 2000H = 1000H + 2000 h; sem oleo, sem 3000/10000',ks,igual(ks,[['KIT-PC-966L-250H',K250.split(' ').sort().join(' ')],['KIT-PC-966L-1000H',K1000],['KIT-PC-966L-2000H',K2000]]));
await W(400);R('Tela da ultima importacao com Criar kits e Desfazer',await p.evaluate(()=>[!!document.querySelector('#ipl-kits'),!!document.querySelector('#ipl-dz')]),await p.evaluate(()=>!!document.querySelector('#ipl-kits')&&!!document.querySelector('#ipl-dz')));
await p.screenshot({path:`/tmp/t100-ult-${WD}.png`});await fit('ultima importacao');
await p.evaluate(()=>document.querySelectorAll('[data-ipkc]').forEach(c=>c.click()));/* item 113: caixas */
await p.evaluate(()=>document.querySelector('#ipl-kits').click());await W(1200);ST=await store();
const kits=Object.values(ST).filter(v=>v&&v.kit).map(v=>[v.codigo,v.kTipo,v.kModelo,v.kRot,v.comps.length]).sort();
R('Kits criados (tipo PC + modelo 966L, sem oleo)',kits,igual(kits,[['KIT-L120F-MAO','PC','L120F','1000H',2],['KIT-PC-966L-1000H','PC','966L','1000H',11],['KIT-PC-966L-2000H','PC','966L','2000H',13],['KIT-PC-966L-250H','PC','966L','250H',6]]));
/* item 102: kits criados pela regra antiga (v480) -> Atualizar kits pela regra nova -> Voltar kits como antes */
const kid=nm=>Object.keys(ST).find(k=>ST[k]&&ST[k].kit&&ST[k].codigo===nm).split('/')[1];
const antigo={};for(const [nm,rf] of [['KIT-PC-966L-1000H',['337-5270','095-1678','436-3443','369-7506','346-8340']],['KIT-PC-966L-2000H',['376-1288','5K-1787']]]){antigo[nm]=rf.map(r=>({id:Object.keys(ST).find(k=>ST[k]&&ST[k].ref===r).split('/')[1],qtd:1}))}
await p.evaluate(async a=>{for(const [id,c] of a)await __db.doc('estoque/'+id).update({comps:c})},[[kid('KIT-PC-966L-1000H'),antigo['KIT-PC-966L-1000H']],[kid('KIT-PC-966L-2000H'),antigo['KIT-PC-966L-2000H']]]);
await p.evaluate(async id=>{await __db.doc('estoque/'+id).update({qtd:1})},kid('KIT-PC-966L-2000H'));await W(500);
await p.evaluate(()=>{__T().NAV.length=0;__T().iplAbrir()});await W(900);
const kdT=await p.evaluate(()=>[...document.querySelectorAll('.ipl-kd')].map(x=>x.innerText.replace(/\s+/g,' ')));
R('Kits antigos: mostra o que muda (1000H +250 h; 2000H +1000 h e 250 h; 250H fora; montado avisa)',kdT,kdT.length===2&&/1000H/.test(kdT[0])&&/\+ 500-0483/.test(kdT[0])&&/\+ 500-0480 x2/.test(kdT[0])&&/2000H/.test(kdT[1])&&/1 montado/.test(kdT[1])&&/\+ 337-5270/.test(kdT[1])&&!kdT.some(t=>/L120F/.test(t)));
await p.screenshot({path:`/tmp/t102-dif-${WD}.png`,fullPage:false});await fit('kits pela regra nova');
await p.evaluate(()=>document.querySelector('#ipl-ka').click());await W(200);
R('Confirmacao avisa o kit montado',await p.evaluate(()=>document.querySelector('#ipl-ask').innerText),/KIT-PC-966L-2000H ja tem kit montado/.test(await p.evaluate(()=>document.querySelector('#ipl-ask').innerText)));
await p.evaluate(()=>document.querySelector('#ipl-ask [data-yes]').click());await W(1200);ST=await store();
const cmp=nm=>ST['estoque/'+kid(nm)].comps.map(c=>ST['estoque/'+c.id].ref+'x'+c.qtd).sort().join(' ');
R('Atualizado: 1000H com 11 e 2000H com 13 pecas; kit feito a mao igual',[cmp('KIT-PC-966L-1000H').split(' ').length,cmp('KIT-PC-966L-2000H').split(' ').length,ST['estoque/kL'].comps.length],cmp('KIT-PC-966L-1000H')===K1000&&cmp('KIT-PC-966L-2000H')===K2000&&ST['estoque/kL'].comps.length===2);
R('Composicao antiga guardada',ST['config/importPlano'].ult.kitsAntes.map(a=>[a.nome,a.comps.length]),igual(ST['config/importPlano'].ult.kitsAntes.map(a=>[a.nome,a.comps.length]),[['KIT-PC-966L-1000H',5],['KIT-PC-966L-2000H',2]]));
R('Depois de atualizar: sem "Kits pela regra nova", com Voltar kits como antes',await p.evaluate(()=>[!!document.querySelector('#ipl-ka'),!!document.querySelector('#ipl-kv')]),await p.evaluate(()=>!document.querySelector('#ipl-ka')&&!!document.querySelector('#ipl-kv')));
await p.evaluate(()=>document.querySelector('#ipl-kv').click());await W(200);await p.evaluate(()=>document.querySelector('#ipl-ask [data-yes]').click());await W(1200);ST=await store();
R('Voltar kits como antes: composicao antiga de volta',[cmp('KIT-PC-966L-1000H').split(' ').length,cmp('KIT-PC-966L-2000H').split(' ').length],cmp('KIT-PC-966L-1000H').split(' ').length===5&&cmp('KIT-PC-966L-2000H').split(' ').length===2&&!ST['config/importPlano'].ult.kitsAntes);
await p.evaluate(async id=>{await __db.doc('estoque/'+id).update({qtd:0})},kid('KIT-PC-966L-2000H'));await W(400);
/* item 103: kits com o nome sugerido feitos a mao (fora do u.kits) tambem entram; kit com outro nome nao */
const kitsOrig=ST['config/importPlano'].ult.kits;
await p.evaluate(async()=>{const d=__db.doc('config/importPlano');const u=(await d.get()).data().ult;u.kits=[];await d.set({ult:u})});await W(500);
await p.evaluate(()=>{__T().NAV.length=0;__T().iplAbrir()});await W(900);
const kd3=await p.evaluate(()=>[...document.querySelectorAll('.ipl-kd b')].map(x=>x.innerText));
R('Kits feitos a mao com o nome sugerido aparecem em Kits pela regra nova (L120F nao)',kd3,igual(kd3,['KIT-PC-966L-1000H','KIT-PC-966L-2000H'])&&await p.evaluate(()=>!document.querySelector('#ipl-kits')));
await p.evaluate(()=>document.querySelector('#ipl-ka').click());await W(200);await p.evaluate(()=>document.querySelector('#ipl-ask [data-yes]').click());await W(1200);ST=await store();
R('Kits feitos a mao atualizados (11 e 13) e antigos guardados; L120F igual',[cmp('KIT-PC-966L-1000H').split(' ').length,cmp('KIT-PC-966L-2000H').split(' ').length],cmp('KIT-PC-966L-1000H')===K1000&&cmp('KIT-PC-966L-2000H')===K2000&&ST['config/importPlano'].ult.kitsAntes.length===2&&ST['estoque/kL'].comps.length===2);
await p.evaluate(async k=>{const d=__db.doc('config/importPlano');const u=(await d.get()).data().ult;u.kits=k;await d.set({ult:u})},kitsOrig);await W(400);
/* ---------- (a) compartimento no plano ---------- */
await p.evaluate(()=>{__T().NAV.length=0;__T().formEq('PC-07')});await W(800);
const nomes=await p.evaluate(()=>[...document.querySelectorAll('#plan [data-pn]')].map(x=>x.innerText));
R('Plano mostra o compartimento no nome',nomes,nomes.includes('OLEO · Hidraulico')&&nomes.includes('OLEO · Motor')&&nomes.includes('FILTRO DO MOTOR'));
await fit('plano');await p.evaluate(()=>{const r=[...document.querySelectorAll('#plan .pe2')].find(r=>r.dataset.cmp==='Hidraulico'&&r.dataset.est==='o1');r.querySelector('[data-trh]').click();r.scrollIntoView({block:'start'})});await W(300);await p.screenshot({path:`/tmp/t100-plano-${WD}.png`});
// adicionar o 15W40 de novo: todas as linhas dele ja tem compartimento -> entra nova linha aberta
await p.fill('#p-q','15w40');await W(300);await p.evaluate(()=>document.querySelector('#p-qh [data-pk="o1"]').click());await W(400);
let n1=await p.evaluate(()=>[...document.querySelectorAll('#plan .pe2')].filter(r=>r.dataset.est==='o1').length);R('Mesmo item entra de novo (outro compartimento)',n1,n1===3);
// escolhe Motor: repetido avisa na hora; salvar bloqueia
await p.evaluate(()=>{const r=[...document.querySelectorAll('#plan .pe2')].filter(r=>r.dataset.est==='o1').pop();const s=r.querySelector('[data-pcs]');s.value='Motor';s.dispatchEvent(new Event('change'))});await W(200);
const av=await p.evaluate(()=>{const r=[...document.querySelectorAll('#plan .pe2')].filter(r=>r.dataset.est==='o1').pop();const e=r.querySelector('.pe-cpe');return e.hidden?'':e.innerText});
R('Repetido (item + compartimento) avisa na hora',av,/Ja esta no plano no compartimento Motor/.test(av));
await p.evaluate(()=>document.querySelector('#sheet .hd-pri').click());await W(500);
R('Salvar bloqueado com repetido',(await itens()).length,(await itens()).length===20);
// outro digitado
await p.evaluate(()=>{const r=[...document.querySelectorAll('#plan .pe2')].filter(r=>r.dataset.est==='o1').pop();const s=r.querySelector('[data-pcs]');s.value='__o';s.dispatchEvent(new Event('change'));const o=r.querySelector('[data-pco]');o.value='redutor do giro';o.dispatchEvent(new Event('input',{bubbles:true}));/* item 105 */document.querySelectorAll('select.ivs').forEach(s=>{if(s.value==='__'){s.value='500';s.dispatchEvent(new Event('change',{bubbles:true}))}})});await W(200);
await p.evaluate(()=>document.querySelector('#sheet .hd-pri').click());await W(800);I=await itens();
R('Outro compartimento digitado salva (Redutor do giro)',I.filter(i=>i.estoqueId==='o1').map(i=>i.comp).sort(),igual(I.filter(i=>i.estoqueId==='o1').map(i=>i.comp).sort(),['Hidraulico','Motor','Redutor do giro']));
// cronograma / registro mostram o compartimento (itNome)
R('Nome com compartimento (cronograma e registro)',await p.evaluate(()=>{const e=__T().eqById('PC-07');return e.itens.filter(i=>i.estoqueId==='o2').map(i=>__T().itNome(i)).sort()}),await p.evaluate(()=>{const e=__T().eqById('PC-07');return e.itens.filter(i=>i.estoqueId==='o2').map(i=>__T().itNome(i)).sort().join('|')==='OLEO SAE 50 · Eixo dianteiro|OLEO SAE 50 · Eixo traseiro|OLEO SAE 50 · Transmissao'}));
await p.evaluate(()=>{__T().NAV.length=0;__T().formTroca('PC-07')});await W(800);
const tp=await p.evaluate(()=>(document.querySelector('#t-plan')||{}).innerText||'');R('Registrar preventiva: itens do plano com o compartimento',tp.slice(0,200),/Oleo hidraulico/.test(tp)&&/Oleo do motor/.test(tp));
await p.fill('#t-q','15w40');await W(300);await p.evaluate(()=>document.querySelector('#t-qh [data-tk="o1"]').click());await W(300);
await p.fill('#t-q','15w40');await W(300);await p.evaluate(()=>document.querySelector('#t-qh [data-tk="o1"]').click());await W(300);
const mk=await p.evaluate(()=>[...document.querySelectorAll('#t-items input[type=checkbox][data-pid]:checked')].map(c=>__T().itNome(__T().eqById('PC-07').itens.find(i=>i.pid===c.dataset.pid))));
R('Registrar: 15W40 duas vezes marca 2 compartimentos (nao soma)',mk,mk.length===2&&mk.every(n=>/15W-40 ·/.test(n)));
await p.screenshot({path:`/tmp/t100-reg-${WD}.png`});
/* ---------- (e) desfazer ---------- */
await p.evaluate(()=>{__T().NAV.length=0;__T().iplAbrir()});await W(700);
await p.evaluate(()=>document.querySelector('#ipl-dz').click());await W(200);await p.evaluate(()=>document.querySelector('#ipl-ask [data-yes]').click());await W(1500);
ST=await store();I=await itens();
R('Desfazer: plano volta (linha antiga como era; a linha manual Redutor fica)',I.map(i=>[i.pid==='a1'?'a1':'x',i.ivSel,i.comp||'']),I.length===2&&I.find(i=>i.pid==='a1').ivSel===500&&!I.find(i=>i.pid==='a1').comp&&I.some(i=>i.comp==='Redutor do giro'));
const rest=Object.keys(ST).filter(k=>k.startsWith('estoque/'));R('Desfazer: itens e kits criados saem (kit feito a mao fica)',rest.sort(),igual(rest.sort(),['estoque/f1','estoque/f2','estoque/kL','estoque/o1','estoque/o2','estoque/o3']));
R('Desfazer: equivalencia sai',ST['config/equivalencias'].pares,ST['config/equivalencias'].pares.length===0);
R('Registro marcado como desfeito',!!ST['config/importPlano'].ult.desfeito,!!ST['config/importPlano'].ult.desfeito);
R('Sem erros na pagina',errs,errs.length===0);
console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
