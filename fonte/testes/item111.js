// Item 111: rascunho dos cadastros com foto/documento, camera dentro do app, uma foto por vez no preparo.
// Uso: node item111.js [frota.html]
const {chromium}=require('playwright');const fs=require('fs');
const html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8').replace('const OS_ON=true;','window.__T=()=>({S,NAV,PEND,formStock,formEq,formKit,formAviso,formMovEst,formOSEdit,osNova,formOS,openOS,uploadPhoto,shrink,goBack,cadr:()=>CADR,guarda:()=>rascJa()});const OS_ON=true;');
const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
const seed0={'equipamentos/MT-01':{codigo:'MT-01',tipo:'Motoniveladora',marca:'Cat',modelo:'140K',status:'ativo',intervaloPrev:500,horimetro:2000,horimetroData:'2026-12-15',alocacao:'DM1',area:'Planta',itens:[{pid:'a1',desc:'Filtro do oleo',estoqueId:'FIL',qtd:1,un:'un',tipo:'filtro',ultimaH:1600,proxH:2100,ivSel:''}]},
 'equipamentos/PC-06':{codigo:'PC-06',tipo:'Pa carregadeira',marca:'Volvo',modelo:'L120F',status:'ativo',intervaloPrev:500,horimetro:100,itens:[]},
 'estoque/FIL':{cat:'FIL',ref:'P550148',alm:'FIL-0010',desc:'Filtro do oleo',marca:'Donaldson',tipo:'filtro',un:'un',minimo:1,qtd:5,fotos:['f0']},
 'estoque/MAN':{cat:'FIL',ref:'R2-12',alm:'FIL-0020',desc:'Filtro de ar',marca:'X',tipo:'filtro',un:'un',minimo:0,qtd:5},
 'config/equivalencias':{pares:[]},'config/listas':{},'config/equipe':{pessoas:[{uid:'ed1',nome:'Gabriel',papel:'editor'},{uid:'adm',nome:'Mario',papel:'admin'}]},
 'os/o301':{num:301,o:{tipo:'cor',eq:'MT-01',hor:'2000',ts:Date.now()-9e6,data:'2026-12-15',fotos:[],resp:[],vinc:'',estado:'',concl:false,aconteceu:'Vazamento',feito:'',pecas:[],por:'mec-1',porNome:'Douglas'}},
 'config/mecanicos':{lista:[{uid:'mec-1',nome:'Douglas',funcao:'Mecanico',mat:'101',ativo:true}]}};
const page=(eu,seed,cam)=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}img{max-width:100%}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.__PWA=true;window.__up=0;window.__del=[];
const A={upload:async b=>{window.__ub=b;return {id:'n'+(++window.__up)+'_'+Date.now()}},delete:async id=>{window.__del.push(id)}};window.claude={use:async n=>n==="db"?window.__db:n==="assets"?A:null};window.__frotaEu=${JSON.stringify(eu)};
${cam==='nao'?"navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('x','NotAllowedError')};":''}</script></head><body>${html}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'},ED={uid:'ed1',papel:'editor',nome:'Gabriel'},MEC={uid:'mec-1',papel:'mecanico',nome:'Douglas'};
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(74),JSON.stringify(v))};
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==','base64');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});const errs=[];
const novo=async w=>{const ctx=await b.newContext({viewport:{width:w||390,height:844},deviceScaleFactor:2});ctx.cfg={eu:ADM,seed:seed0};
  await ctx.route('https://app.test/**',r=>r.request().url().includes('_blob')?r.fulfill({contentType:'image/png',body:PNG}):r.fulfill({contentType:'text/html',body:page(ctx.cfg.eu,ctx.cfg.seed,ctx.cfg.cam)}));return ctx};
const abre=async ctx=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('https://app.test/');await p.waitForTimeout(1300);return p};
const mata=async p=>{p.goto('chrome://crash').catch(()=>{});await new Promise(r=>setTimeout(r,500));await p.close().catch(()=>{})};
const W=(p,ms)=>p.waitForTimeout(ms||350);
const val=(p,s)=>p.evaluate(s=>{const x=document.querySelector(s);return x?x.type==='checkbox'?x.checked:x.value:null},s);
const txt=(p,s)=>p.evaluate(s=>{const x=document.querySelector(s);return x?x.textContent:null},s);
const rasc=p=>p.evaluate(()=>Object.keys(localStorage).filter(k=>/cadRasc/.test(k)));
const ck=(p,s)=>p.evaluate(s=>{const x=document.querySelector(s);if(!x)return false;x.click();return true},s);
const foto=async p=>{await p.click('#sheet [data-pa]');await p.click('[data-pk="cam"]');await p.waitForSelector('.cmf [data-cf="t"]:not([disabled])')};
for(const w of [390,360]){const t=w+'px ';
  // ---- item novo: etapa da referencia
  let ctx=await novo(w),p=await abre(ctx);await p.evaluate(()=>__T().formStock());await W(p);await p.fill('#s-idq','222-9021');await W(p,500);await mata(p);p=await abre(ctx);
  R(t+'item novo, etapa da referencia: volta com o que digitou',await val(p,'#s-idq'),await val(p,'#s-idq')==='222-9021'&&await p.evaluate(()=>!!document.querySelector('#s-go')));
  await p.click('#s-go');await W(p);
  // ---- item novo completo, antes da foto
  await p.selectOption('#s-cat','FIL');await p.fill('#s-desc','Filtro secundario');await p.fill('#s-dfab','Nome longo do catalogo');await p.fill('#s-aplic','Ar da cabine');await p.fill('#s-marca','Cat');await p.fill('#s-un','un');await p.fill('#s-qtd','3');await p.fill('#s-min','1');await p.fill('#s-local','A1');
  await p.fill('#s-encq','MT-01');await W(p);await ck(p,'[data-encadd]');await p.evaluate(()=>{const b=document.querySelector('#sheet .sh-body');b.scrollTop=300});
  const y0=await p.evaluate(()=>document.querySelector('#sheet .sh-body').scrollTop);
  await foto(p); /* camera aberta: app morre aqui, sem nenhuma espera */
  if(w===360||w===390)await p.screenshot({path:`/tmp/camera_${w}.png`});
  const cx=await p.evaluate(()=>{const r=document.querySelector('.cmf').getBoundingClientRect(),a=document.querySelector('.cmf [data-cf="t"]').getBoundingClientRect();return {fora:document.querySelector('.cmf').scrollWidth>innerWidth,tirarEmb:a.bottom<=innerHeight,h:a.height}});R(t+'camera: botao Tirar visivel sem rolar',cx,!cx.fora&&cx.tirarEmb);
  await mata(p);p=await abre(ctx);
  const C=()=>p.evaluate(()=>Object.fromEntries(['ref','cat','desc','dfab','aplic','marca','un','qtd','min','local'].map(k=>[k,(document.querySelector('#s-'+k)||{}).value])));
  let c=await C();R(t+'morto com a camera aberta: todos os campos voltam',c,c.ref==='222-9021'&&c.cat==='FIL'&&c.desc==='Filtro secundario'&&c.dfab==='Nome longo do catalogo'&&c.aplic==='Ar da cabine'&&c.marca==='Cat'&&c.un==='un'&&c.qtd==='3'&&c.min==='1'&&c.local==='A1');
  R(t+'encaixe volta',await txt(p,'#s-enc'),/MT-01/.test(await txt(p,'#s-enc')));
  const y1=await p.evaluate(()=>document.querySelector('#sheet .sh-body').scrollTop);R(t+'mesma altura da tela',[y0,y1],Math.abs(y0-y1)<3&&y0>0);
  R(t+'aviso curto',await txt(p,'.toast'),await txt(p,'.toast')==='Cadastro recuperado');
  R(t+'nada gravado no banco',0,await p.evaluate(()=>!Object.values(__store).some(x=>x.desc==='Filtro secundario')));
  // ---- foto pela camera: Tirar, Repetir, Usar
  await foto(p);await p.click('[data-cf="t"]');await p.waitForSelector('.cmf [data-cf="u"]:not([hidden])');
  if(w===360)await p.screenshot({path:'/tmp/camera_tirada_360.png'});
  await p.click('[data-cf="r"]');await p.waitForSelector('.cmf [data-cf="t"]:not([disabled]):not([hidden])');await p.evaluate(()=>window.__tr=document.querySelector('.cmf video').srcObject.getTracks()[0]);
  await p.click('[data-cf="t"]');await p.waitForSelector('.cmf [data-cf="u"]:not([hidden])');R(t+'camera desliga depois de tirar',await p.evaluate(()=>__tr.readyState),await p.evaluate(()=>__tr.readyState)==='ended');
  await p.click('[data-cf="u"]');await p.waitForSelector('[data-fe="orig"]');await p.click('[data-fe="orig"]');await W(p,600);
  R(t+'foto entrou no formulario; camera fechada',0,await p.evaluate(()=>document.querySelectorAll('#s-ph .ph-th').length===1&&!document.querySelector('.cmf')));
  await mata(p);p=await abre(ctx);c=await C();R(t+'morto depois da foto: campos e foto voltam',c.desc,c.desc==='Filtro secundario'&&await p.evaluate(()=>document.querySelectorAll('#s-ph .ph-th').length===1));
  // sair pergunta; continuar; salvar
  await p.evaluate(()=>__T().goBack());await W(p);R(t+'sair pergunta antes de perder',await txt(p,'.os-scr h2'),await txt(p,'.os-scr h2')==='Sair sem salvar?');await ck(p,'.os-scr [data-x]');await W(p);
  await p.click('#sheet .hd-pri');await W(p,700);
  const sv=await p.evaluate(()=>Object.values(__store).find(x=>x.desc==='Filtro secundario'));R(t+'Salvar grava tudo, com foto e encaixe',sv&&{f:sv.fotos,e:sv.encaixe,q:sv.qtd,r:sv.ref},!!sv&&sv.fotos.length===1&&sv.encaixe[0]==='MT-01'&&sv.qtd===3&&sv.ref==='222-9021');
  R(t+'foto salva nao foi apagada; rascunho apagado',[await p.evaluate(()=>__del),await rasc(p)],(await p.evaluate(()=>__del.length))===0&&(await rasc(p)).length===0);
  await mata(p);p=await abre(ctx);R(t+'depois de salvar nao volta no formulario',0,!(await p.evaluate(()=>!!document.querySelector('#fs'))));
  // ---- sair confirmando apaga
  await p.evaluate(()=>__T().formStock(null,{ref:'ABC-1'}));await W(p);await p.evaluate(()=>__T().goBack());await W(p);R(t+'formulario sem mudanca: sai sem perguntar',0,await p.evaluate(()=>!document.querySelector('.os-scr')&&!document.querySelector('#fs')));
  await p.evaluate(()=>__T().formStock(null,{ref:'ABC-1'}));await W(p);await p.fill('#s-desc','xx');await W(p,400);const r1=await rasc(p);await p.evaluate(()=>__T().goBack());await W(p);await ck(p,'#ss-ok');await W(p);R(t+'Sair confirmado apaga o rascunho',[r1.length,(await rasc(p)).length],r1.length===1&&(await rasc(p)).length===0);
  // ---- sem referencia (mangueira)
  await p.evaluate(()=>{__T().formStock()});await W(p);const temMan=await p.evaluate(()=>!!document.querySelector('#s-cat option[value="MAN"]'));await ck(p,'#s-sr');await W(p);await p.fill('#s-desc','Mangueira hidr');await W(p,400);await mata(p);p=await abre(ctx);
  R(t+'sem referencia: volta travado',{temMan},await p.evaluate(()=>document.querySelector('#s-ref').disabled&&document.querySelector('#s-desc').value==='Mangueira hidr'));
  // ---- outro usuario nao ve
  ctx.cfg.eu=ED;await mata(p);p=await abre(ctx);R(t+'outro usuario: nao ve o rascunho',0,!(await p.evaluate(()=>!!document.querySelector('#fs'))));ctx.cfg.eu=ADM;await mata(p);p=await abre(ctx);R(t+'dono volta nele',await val(p,'#s-desc'),await val(p,'#s-desc')==='Mangueira hidr');
  await ctx.close();
  // ---- edicao de item: saldo andou / cadastro mudou
  ctx=await novo(w);p=await abre(ctx);await p.evaluate(()=>__T().formStock('FIL'));await W(p);await p.fill('#s-local','B2');await W(p,500);await mata(p);
  ctx.cfg.seed={...seed0,'estoque/FIL':{...seed0['estoque/FIL'],qtd:2}};p=await abre(ctx);R(t+'edicao: saldo mudou por movimento, usa o saldo novo',[await val(p,'#s-local'),await val(p,'#s-qtd')],await val(p,'#s-local')==='B2'&&await val(p,'#s-qtd')==='2');
  // muda com o recuperado aberto (sincronizou depois)
  await p.evaluate(async()=>{await __db.doc('estoque/FIL').update({qtd:1})});await W(p);await p.click('#sheet .hd-pri');await W(p,600);let f=await p.evaluate(()=>__store['estoque/FIL']);R(t+'saldo que chegou depois nao e sobrescrito',[f.qtd,f.local],f.qtd===1&&f.local==='B2');
  await p.evaluate(()=>__T().formStock('FIL'));await W(p);await p.fill('#s-local','C3');await W(p,500);const g0=await p.evaluate(()=>JSON.parse(JSON.stringify(__store)));await mata(p);
  ctx.cfg.seed=g0;p=await abre(ctx);R(t+'edicao igual: volta',await val(p,'#s-local'),await val(p,'#s-local')==='C3');
  await p.evaluate(async()=>{await __db.doc('estoque/FIL').update({marca:'Outra'})});await W(p);await p.click('#sheet .hd-pri');await W(p,600);R(t+'mudou em outro celular depois de voltar: pergunta',await txt(p,'#delbox'),/mudou em outro celular/.test(await txt(p,'#delbox'))&&await p.evaluate(()=>__store['estoque/FIL'].local!=='C3'));
  await mata(p);ctx.cfg.seed={...g0,'estoque/FIL':{...g0['estoque/FIL'],marca:'Nova'}};p=await abre(ctx);R(t+'cadastro mudou com o app fechado: abre o atual e avisa',[await val(p,'#s-local'),await val(p,'#s-marca'),await txt(p,'.toast')],await val(p,'#s-local')==='B2'&&await val(p,'#s-marca')==='Nova'&&/mudou/.test(await txt(p,'.toast')));
  await ctx.close();
  // ---- equipamento
  ctx=await novo(w);p=await abre(ctx);await p.evaluate(()=>__T().formEq('MT-01',1));await W(p);await p.fill('#e-serie','SN9');await p.fill('#e-obs','obs nova');await p.evaluate(()=>document.querySelector('[data-ivb="250"]').click());
  await p.fill('#p-q','R2-12');await W(p);await ck(p,'#p-qh [data-pk]');await W(p);await p.evaluate(()=>{const r=document.querySelectorAll('#plan .pe2')[1];r.querySelector('[data-trh]').click();const q=r.querySelector('[data-p="qtd"]');q.value='4';q.dispatchEvent(new Event('input',{bubbles:true}));const s=r.querySelector('[data-pcs]');s.value='Motor';s.dispatchEvent(new Event('change',{bubbles:true}));
    const a=document.querySelector('#plan .pe2');a.querySelector('[data-trh]').click();const b=a.querySelector('[data-perp]');if(b){b.click();a.querySelector('[data-perv]').value='2300';a.querySelector('[data-rpm]').click()}});await W(p,500);
  const nEq=async()=>p.evaluate(()=>({serie:document.querySelector('#e-serie').value,obs:document.querySelector('#e-obs').value,iv:document.querySelector('#e-ivp').value,ivb:(document.querySelector('[data-ivb][aria-pressed="true"]')||{}).textContent,n:document.querySelectorAll('#plan .pe2').length,q:document.querySelectorAll('#plan .pe2')[1].querySelector('[data-p="qtd"]').value,c:document.querySelectorAll('#plan .pe2')[1].dataset.cmp,nm:document.querySelectorAll('#plan .pe2')[1].querySelector('[data-pn]').textContent,rp:(document.querySelector('#plan [data-perv]')||{}).value,rm:!!document.querySelector('#plan [data-rpm][aria-pressed="true"]')}));
  const e0=await nEq();await mata(p);ctx.cfg.seed={...seed0,'equipamentos/MT-01':{...seed0['equipamentos/MT-01'],horimetro:2010}};p=await abre(ctx);const e1=await nEq();
  R(t+'equipamento: campos, intervalo e plano voltam iguais',e1,JSON.stringify(e0)===JSON.stringify(e1)&&e1.serie==='SN9'&&e1.q==='4'&&e1.c==='Motor'&&e1.rp==='2300'&&e1.rm);
  R(t+'equipamento: horimetro novo aparece',await val(p,'#e-horimetro'),await val(p,'#e-horimetro')==='2010');
  await p.evaluate(()=>{/* item 105 */document.querySelectorAll('select.ivs').forEach(s=>{if(s.value==='__'){s.value='500';s.dispatchEvent(new Event('change',{bubbles:true}))}})});await p.click('#sheet .hd-pri');await W(p,900);const es=await p.evaluate(()=>__store['equipamentos/MT-01']);R(t+'equipamento: salva com tudo',{s:es.serie,h:es.horimetro,i:es.itens.map(i=>[i.desc,i.qtd,i.comp,i.proxH]),iv:es.intervaloPrev},es.serie==='SN9'&&es.horimetro===2010&&es.itens.length===2&&es.itens[1].qtd===4&&es.itens[1].comp==='Motor'&&es.intervaloPrev===250);
  // equipamento novo com documento
  await p.evaluate(()=>__T().formEq());await W(p);await p.fill('#e-codigo','CB-99');await p.setInputFiles('#e-docs input[type=file]',{name:'doc.png',mimeType:'image/png',buffer:PNG});await W(p,700);await mata(p);p=await abre(ctx);
  R(t+'equipamento novo: TAG e documento anexado voltam',[await val(p,'#e-codigo'),await txt(p,'#e-docs')],await val(p,'#e-codigo')==='CB-99'&&/doc\.jpg/.test(await txt(p,'#e-docs')));await ctx.close();
  // ---- kit
  ctx=await novo(w);p=await abre(ctx);await p.evaluate(()=>__T().formKit());await W(p);await p.selectOption('#k-tp','MN');await p.evaluate(()=>{const s=document.querySelector('#k-mod');s.selectedIndex=1;s.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('[data-kiv]').click()});await p.fill('#k-q','P550148');await W(p);await ck(p,'#k-qh [data-kp]');await W(p,500);
  const k0=await p.evaluate(()=>[document.querySelector('#k-nome').value,document.querySelector('#k-mod').value,document.querySelectorAll('.kr').length]);await mata(p);p=await abre(ctx);const k1=await p.evaluate(()=>[document.querySelector('#k-nome').value,document.querySelector('#k-mod').value,document.querySelectorAll('.kr').length]);R(t+'kit volta igual',k1,JSON.stringify(k0)===JSON.stringify(k1)&&k1[2]===1&&!!k1[0]);
  // item cadastrado a partir do kit: volta no item e depois no kit
  await p.fill('#k-q','NOVO77');await W(p);await ck(p,'#k-cad');await W(p);await p.fill('#s-desc','Item do kit');await W(p,500);await mata(p);p=await abre(ctx);R(t+'item aberto a partir do kit volta',await val(p,'#s-desc'),await val(p,'#s-desc')==='Item do kit');
  await p.selectOption('#s-cat','FIL');await p.fill('#s-marca','X');await p.click('#sheet .hd-pri');await W(p,1300);R(t+'salvou e voltou ao kit com o item novo',await p.evaluate(()=>document.querySelectorAll('.kr').length),await p.evaluate(()=>document.querySelectorAll('.kr').length)===2);await ctx.close();
  // ---- aviso
  ctx=await novo(w);p=await abre(ctx);await p.evaluate(()=>__T().formAviso({}));await W(p);await ck(p,'[data-pp="ed1"]');await p.fill('#avn-t','Comprar filtro');await W(p,500);await mata(p);p=await abre(ctx);R(t+'aviso volta com pessoa e texto',[await val(p,'#avn-t'),await txt(p,'.toast')],await val(p,'#avn-t')==='Comprar filtro'&&await p.evaluate(()=>!!document.querySelector('.chip.on'))&&await txt(p,'.toast')==='Aviso recuperado');
  await ck(p,'#avn-go');await W(p,600);R(t+'aviso enviado uma vez, sem perguntar, rascunho apagado',0,await p.evaluate(()=>Object.keys(__store).filter(k=>k.startsWith('avisos/')).length===1&&!document.querySelector('.os-scr'))&&(await rasc(p)).length===0);await ctx.close();
  // ---- OS continua igual (mini app) + peca sem cadastro + camera
  ctx=await novo(w);ctx.cfg.eu=MEC;p=await abre(ctx);await p.evaluate(()=>{__T().S.osEd=null;__T().formOSEdit('o301')});await W(p,500);await p.fill('#ed-feito','Troca');await W(p,300);const psc=await ck(p,'#sheet [data-psc]');await W(p);
  if(psc){await p.fill('#sc-n','abracadeira');await p.click('#sc-f');await p.click('[data-pk="cam"]');await p.waitForSelector('.cmf [data-cf="t"]:not([disabled])');await mata(p);p=await abre(ctx);await W(p,600);R(t+'mini app: OS e Peca sem cadastro voltam abertas',[await val(p,'#ed-feito'),await val(p,'#sc-n')],await val(p,'#ed-feito')==='Troca'&&await val(p,'#sc-n')==='abracadeira');
    await p.click('#sc-f');await p.click('[data-pk="cam"]');await p.waitForSelector('.cmf [data-cf="t"]:not([disabled])');const z=await p.evaluate(()=>{const r=document.querySelector('.cmf [data-cf="t"]').getBoundingClientRect();return !!document.elementFromPoint(r.x+9,r.y+9).closest('.cmf')});R(t+'camera por cima da janela da OS',z,z);
    await p.goBack().catch(()=>{});await W(p);R(t+'voltar do celular fecha so a camera',0,await p.evaluate(()=>!document.querySelector('.cmf')&&!!document.querySelector('#sc-n')))}else R(t+'botao Sem cadastro achado',0,false);await ctx.close();
  // ---- sem permissao: camera do celular
  ctx=await novo(w);ctx.cfg.cam='nao';p=await abre(ctx);await p.evaluate(()=>__T().formStock('MAN'));await W(p);await p.click('#sheet [data-pa]');const [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),p.click('[data-pk="cam"]')]);
  R(t+'sem permissao: abre a camera do celular',!!fc,!!fc);await ctx.close()}
// ---- memoria: uma foto de cada vez
{const ctx=await novo(390),p=await abre(ctx);const r=await p.evaluate(async()=>{let viv=0,max=0;const o=document.createElement.bind(document);const cs=[];document.createElement=n=>{const x=o(n);if(n==='canvas')cs.push(x);return x};
  const c=o('canvas');c.width=4000;c.height=3000;const g=c.getContext('2d');g.fillStyle='#678';g.fillRect(0,0,4000,3000);g.fillStyle='#c33';g.fillRect(900,900,1500,900);const bl=await new Promise(k=>c.toBlob(k,'image/jpeg'));
  const a=await __T().shrink(new File([bl],'a.jpg',{type:'image/jpeg'}),'proc');return {soltos:cs.every(x=>x.width===0&&x.height===0),n:cs.length,kb:Math.round(a.size/1024)}});R('preparo da foto solta os canvas',r,r.soltos&&r.n>0&&r.kb>1);await ctx.close()}
console.log('\nerros de pagina:',errs.length?errs:'nenhum');console.log(`\n${nok} ok, ${nfa} falhas`);await b.close()})();
