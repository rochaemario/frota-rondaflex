// Item 109: OS com uma linha por compartimento de oleo ("Onde foi?"), app e mini app; Registrar liga por compartimento e pergunta
// "So desta vez" / "Mudar no plano" quando o oleo difere do plano. Caso real OS 0274 (MT-01, 10W30: transmissao 12, eixo dianteiro 16,
// eixo traseiro 18, cubos 6 = uma baixa de 52; Mobil no motor 15).
// Uso: node item109.js [frota.html]
const {chromium}=require('playwright');const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'/home/claude/frota.html','utf8');const fake=fs.readFileSync(__dirname+'/fakedb.js','utf8');
html=html.replace('const OS_ON=true;','window.__T=()=>({S,formOS,formOSEdit,osDraftNovo,osRegistrar,osById,openOS,openOSInf});const OS_ON=true;');
const OLD=new Date('2026-12-15T10:00').getTime();
const it=(pid,desc,st,q,comp,o)=>({pid,desc,espec:'',estoqueId:st,qtd:q,un:'L',tipo:'oleo',ivSel:500,ultimaH:1000,ultimaData:'2026-10-01',...(comp?{comp}:{}),...(o||{})});
const PLAN=[it('m1','Oleo do motor','MOB',20,'Motor'),it('et','Oleo','W30',18,'Eixo traseiro',{ivSel:1000}),it('ed','Oleo','W30',16,'Eixo dianteiro',{ivSel:1000}),it('cu','Oleo','W30',6,'Cubos',{ivSel:1000}),it('tr','Oleo','W30',12,'Transmissao',{ivSel:1000}),it('hi','Oleo','HID',60,'Hidraulico',{ivSel:2000})];
const S_=(ref,alm,desc,tipo,un,qtd)=>({ref,alm,desc,marca:'X',tipo,un,minimo:0,qtd});
const pc=(id,nome,cod,un,q,x)=>({k:'est',id,nome,cod,un,qtd:q,...(x||{})});
const EQ=c=>({codigo:c,tipo:'Motoniveladora',status:'ativo',intervaloPrev:500,horimetro:2000,horimetroData:'2026-12-15',itens:PLAN});
const OS=(num,eq,tipo,pecas)=>({num,o:{tipo,eq,hor:'2000',por:'adm',porNome:'Mario',ts:OLD,data:'2026-12-15',fotos:[],resp:[],vinc:'',estado:'operando',concl:true,aconteceu:'Os '+num,feito:'Troca',pecas}});
const seed={'equipamentos/MT-01':EQ('MT-01'),'equipamentos/MT-02':EQ('MT-02'),'equipamentos/MT-03':EQ('MT-03'),
 'estoque/MOB':S_('15W40','LUB-0006','Oleo Mobil 15W-40','oleo','L',300),'estoque/W30':S_('10W30','LUB-0011','Oleo 10W30','oleo','L',200),'estoque/HID':S_('AW68','LUB-0068','Oleo hidraulico AW68','oleo','L',100),
 'estoque/URS':S_('URSA','LUB-0010','Oleo Ursa 15W-40','oleo','L',100),'estoque/FIL':S_('P550148','FIL-0010','Filtro do oleo','filtro','un',5),
 'config/equivalencias':{pares:[]},
 'os/o274':OS(274,'MT-01','prev',[pc('W30','Oleo 10W30','LUB-0011','L',52,{cmp:[{c:'Eixo traseiro',q:18},{c:'Eixo dianteiro',q:16},{c:'Cubos',q:6,n:4,u:1.5},{c:'Transmissao',q:12}]}),pc('FIL','Filtro do oleo','FIL-0010','un',1)]),
 'os/o275':OS(275,'MT-01','cor',[pc('W30','Oleo 10W30','LUB-0011','L',10)]),
 'os/o280':OS(280,'MT-02','prev',[pc('URS','Oleo Ursa 15W-40','LUB-0010','L',15,{cmp:[{c:'Motor',q:15}]})]),
 'os/o281':OS(281,'MT-03','prev',[pc('URS','Oleo Ursa 15W-40','LUB-0010','L',15,{cmp:[{c:'Motor',q:15}]})]),
 'config/mecanicos':{lista:[{uid:'mec-1',nome:'Douglas',funcao:'Mecanico',mat:'101',ativo:true}]}};
const page=eu=>`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style><script>${fake};window.__db=__mkdb(${JSON.stringify(seed)});window.claude={use:async n=>n==="db"?window.__db:null};window.__frotaEu=${JSON.stringify(eu)}</script></head><body>${html}</body></html>`;
const ADM={uid:'adm',papel:'admin',nome:'Mario'},MEC={uid:'mec-1',papel:'mecanico',nome:'Douglas'};
let nok=0,nfa=0;const R=(k,v,ok)=>{ok?nok++:nfa++;console.log((ok?'ok   ':'FALHA ')+k.padEnd(80),JSON.stringify(v))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const abre=async(eu,w)=>{const ctx=await b.newContext({viewport:{width:w||390,height:844},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await ctx.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:page(eu)}));await p.goto('http://app.test/');await p.waitForTimeout(1500);return p};
const W=(p,ms)=>p.waitForTimeout(ms||300);const ck=(p,s)=>p.evaluate(s=>{const x=document.querySelector(s);if(!x)return false;x.click();return true},s);
const col=(p,c)=>p.evaluate(async c=>(await window.__db.collection(c).get()).docs.map(d=>({id:d.id,...d.data()})),c);
const doc=(p,x)=>p.evaluate(async x=>{const d=await window.__db.doc(x).get();return d.exists?JSON.parse(JSON.stringify(d.data())):null},x);
const toasts=p=>p.evaluate(()=>[...document.querySelectorAll('.toast')].map(x=>x.innerText).join('|'));
const lat=p=>p.evaluate(()=>{const s=document.querySelector('#sheet .sh-body');return s?s.scrollWidth>s.clientWidth+1:false});
const linhas=p=>p.evaluate(()=>[...document.querySelectorAll('#sheet .os-pc.q129r')].map(r=>({n:r.querySelector('.t').innerText.split('\n')[0],q:(r.querySelector('[data-pqi]')||{}).value,c:(r.querySelector('.cw109-b b')||{}).innerText||null,er:!!r.querySelector('.cw109-e')})));
const escolhe=async(p,i,c)=>{if(!(await p.evaluate(i=>!!document.querySelector(`#sheet [data-cwo="${i}"]`),i))){await ck(p,`#sheet [data-cw="${i}"]`);await W(p,200)}
  const ok=await p.evaluate(([i,c])=>{const x=[...document.querySelectorAll(`#sheet [data-cwo="${i}"]`)].find(b=>b.dataset.v===c);if(!x)return false;x.click();return true},[i,c]);await W(p,250);return ok};
const qtd=async(p,i,v)=>{await p.evaluate(([i,v])=>{const f=document.querySelector(`#sheet [data-pqi="${i}"]`);f.focus();f.value=v;f.dispatchEvent(new Event('input',{bubbles:true}));f.dispatchEvent(new Event('change',{bubbles:true}));f.blur()},[i,v]);await W(p,150)};
const addEst=async(p,q,id)=>{await ck(p,'#sheet [data-pprev],#sheet [data-pest]');await W(p,400);await p.fill('#pp-q,.os-modal input[type=search]',q).catch(()=>{});
  await p.evaluate(q=>{const i=document.querySelector('#pp-q')||document.querySelector('.os-busca');if(i){i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}))}},q);await W(p,300);
  const ok=await ck(p,`[data-st="${id}"]`);await W(p,400);return ok};
for(const w of [390,360])for(const [eu,qm] of [[ADM,'app'],[MEC,'mini app']]){const k=w+'px '+qm+': ';const p=await abre(eu,w);
  await p.evaluate(()=>{const T=__T();T.S.osDraft={...T.osDraftNovo('MT-01'),tipo:'prev',hor:'2010',aconteceu:'Teste 109',concl:true,feito:'Troca de oleos',estado:'operando',pecas:[{k:'est',id:'W30',nome:'Oleo 10W30',cod:'LUB-0011',un:'L',qtd:1},{k:'est',id:'FIL',nome:'Filtro do oleo',cod:'FIL-0010',un:'un',qtd:1}]};T.formOS()});await W(p,600);
  let L=await linhas(p);R(k+'"Onde foi?" so na linha do oleo, com "Escolher ›"',L,L[0].c==='Escolher ›'&&L[1].c===null);
  const cor=await p.evaluate(()=>getComputedStyle(document.querySelector('#sheet .cw109-b b')).color);R(k+'"Escolher" em amarelo escuro',cor,/138, 93, 0/.test(cor));
  const q0=await p.evaluate(()=>!!document.querySelector('#sheet .os-pc [data-ca]'));R(k+'sem o "+ Compartimento" antigo',q0,!q0);
  await ck(p,'#sheet [data-cw="0"]');await W(p);let ops=await p.evaluate(()=>[...document.querySelectorAll('#sheet [data-cwo="0"]')].map(b=>b.innerText).concat([...document.querySelectorAll('#sheet [data-cwt="0"]')].map(b=>b.innerText)));
  R(k+'opcoes na propria linha: lista em ordem + Outro',ops,ops.join(',')==='Arrefecimento,Cabine,Cubos,Eixo dianteiro,Eixo traseiro,Hidraulico,Motor,Transmissao,Outro');
  if(w===390){await p.evaluate(()=>document.querySelector('#sheet .cw109').scrollIntoView({block:'center'}));await W(p,200);await p.screenshot({path:`/tmp/i109_aberto_${qm.replace(' ','')}.png`})}
  R(k+'sem rolagem lateral com as opcoes abertas',null,!(await lat(p)));
  await escolhe(p,0,'Eixo traseiro');await qtd(p,0,'18');
  L=await linhas(p);R(k+'escolheu: compartimento em azul na linha',L[0],L[0].c==='Eixo traseiro ›'&&L[0].q==='18');
  // mesmo oleo de novo = linha nova (nao soma)
  const ad=await addEst(p,'10W30','W30');L=await linhas(p);R(k+'mesmo oleo de novo cria linha nova com qtd 1',{ad,L:L.map(x=>x.n+':'+x.q)},L.length===3&&L[2].q==='1'&&L[0].q==='18');
  ops=await p.evaluate(()=>[...document.querySelectorAll('#sheet [data-cwo="2"]')].map(b=>b.dataset.v));R(k+'linha nova ja abre o "Onde foi?" sem o Eixo traseiro',ops,ops.length>0&&!ops.includes('Eixo traseiro'));
  await escolhe(p,2,'Eixo dianteiro');await qtd(p,2,'16');
  for(const [c,q] of [['Cubos','6'],['Transmissao','12']]){await addEst(p,'10W30','W30');const i=(await linhas(p)).length-1;await escolhe(p,i,c);await qtd(p,i,q)}
  // linha sem compartimento: nao salva preventiva
  await addEst(p,'10W30','W30');let n=(await linhas(p)).length;await ck(p,'#sheet [data-cw="'+(n-1)+'"]');await W(p,200);
  await ck(p,'#sheet .hd-pri');await W(p,700);L=await linhas(p);let os=(await col(p,'os')).find(x=>x.o&&x.o.aconteceu==='Teste 109');
  R(k+'preventiva sem "Onde foi?": alerta na propria linha e nao salva',{L:L[n-1],t:await toasts(p)},L[n-1].er&&!os&&/Escolha onde foi/.test(await toasts(p)));
  await ck(p,`#sheet [data-prm="${n-1}"]`);await W(p);
  // outro oleo no motor + Outro digitado com acento
  await addEst(p,'Ursa','URS');n=(await linhas(p)).length;await escolhe(p,n-1,'Motor');await qtd(p,n-1,'15');
  await addEst(p,'AW68','HID');n=(await linhas(p)).length;await ck(p,`#sheet [data-cw="${n-1}"]`);await W(p,200);await ck(p,`#sheet [data-cwt="${n-1}"]`);await W(p,250);
  await p.evaluate(()=>{const f=document.querySelector('#sheet #cw109-in');f.value='caixa de reducão'});await ck(p,`#sheet [data-cwu="${n-1}"]`);await W(p,250);await qtd(p,n-1,'2.5');
  L=await linhas(p);R(k+'Outro digitado perde o acento; litros aceitam decimal',L[n-1],L[n-1].c==='Caixa de reducao ›'&&L[n-1].q==='2.5');
  if(w===390)await p.screenshot({path:`/tmp/i109_form_${qm.replace(' ','')}.png`,fullPage:true});
  R(k+'sem rolagem lateral',null,!(await lat(p)));
  const enq=await p.evaluate(()=>[...document.querySelectorAll('#sheet .cw109')].every(c=>{const r=c.getBoundingClientRect(),q=c.closest('.os-pc').getBoundingClientRect();return r.left>=q.left-1&&r.right<=q.right+1}));R(k+'"Onde foi?" dentro do cartao',enq,enq);
  await ck(p,'#sheet .hd-pri');await W(p,1400);os=(await col(p,'os')).find(x=>x.o&&x.o.aconteceu==='Teste 109');
  const P=os&&os.o.pecas||[],pw=P.find(x=>x.id==='W30'),pu=P.find(x=>x.id==='URS'),ph=P.find(x=>x.id==='HID'),pf=P.find(x=>x.id==='FIL');
  R(k+'gravou: uma peca do 10W30 com 52 L e 4 compartimentos',pw,!!pw&&pw.qtd===52&&pw.cmp.length===4&&!('c' in pw)&&P.filter(x=>x.id==='W30').length===1&&['Eixo traseiro:18','Eixo dianteiro:16','Cubos:6','Transmissao:12'].every(z=>pw.cmp.some(c=>c.c+':'+c.q===z)));
  R(k+'gravou: Ursa no Motor 15, AW68 2,5 no Outro, filtro sem compartimento',{pu,ph,pf},!!pu&&pu.qtd===15&&pu.cmp[0].c==='Motor'&&!!ph&&ph.qtd===2.5&&ph.cmp[0].c==='Caixa de reducao'&&!!pf&&!pf.cmp&&!('c' in pf));
  await p.context().close()}
// corretiva: "Onde foi?" opcional
{const p=await abre(MEC,390);await p.evaluate(()=>{const T=__T();T.S.osDraft={...T.osDraftNovo('MT-01'),tipo:'cor',hor:'2010',aconteceu:'Corr 109',concl:true,feito:'x',estado:'operando',pecas:[{k:'est',id:'W30',nome:'Oleo 10W30',cod:'LUB-0011',un:'L',qtd:3}]};T.formOS()});await W(p,600);
  await ck(p,'#sheet .hd-pri');await W(p,1200);const os=(await col(p,'os')).find(x=>x.o&&x.o.aconteceu==='Corr 109');R('corretiva salva sem compartimento',os&&os.o.pecas,!!os&&os.o.pecas[0].qtd===3&&!os.o.pecas[0].cmp);await p.context().close()}
// Editar OS: gravada vira linhas; sem mudar nada nao regrava; mudar regrava
for(const [eu,qm] of [[ADM,'admin'],[MEC,'mecanico']]){const p=await abre(eu,360);const k='Editar OS ('+qm+'): ';
  if(qm==='mecanico'){await p.context().close();break}
  await p.evaluate(()=>__T().formOSEdit('o274'));await W(p,700);let L=await linhas(p);
  R(k+'OS antiga vira uma linha por compartimento',L.map(x=>x.c+'='+x.q),L.length===4&&['Eixo traseiro ›=18','Eixo dianteiro ›=16','Cubos ›=6','Transmissao ›=12'].every(z=>L.some(x=>x.c+'='+x.q===z)));
  const fil=await p.evaluate(()=>[...document.querySelectorAll('#sheet .os-pc:not(.q129r) .t')].map(x=>x.innerText.split('\n')[0]));R(k+'filtro continua como linha gravada',fil,fil.length===1&&/Filtro/.test(fil[0]));
  await p.evaluate(()=>document.querySelector('#sheet .cw109').scrollIntoView({block:'start'}));await W(p,200);await p.screenshot({path:'/tmp/i109_editar.png'});
  const e0=(await col(p,'ose')).length;await ck(p,'#sheet .hd-pri');await W(p,800);let t=await toasts(p);R(k+'sem mudar nada: "Nada mudou" e nada gravado',t,/Nada mudou/.test(t)&&(await col(p,'ose')).length===e0);
  const ic=L.findIndex(x=>x.c==='Cubos ›');await qtd(p,ic,'7');await ck(p,'#sheet .hd-pri');await W(p,1500);
  const v=await p.evaluate(()=>{const o=__T().osById('o274');return o.pecas.map(x=>({id:x.id,q:x.qtd,c:(x.cmp||[]).map(c=>c.c+':'+c.q)}))});
  R(k+'mudou Cubos para 7: OS com 53 L e os 4 compartimentos',v,v.length===2&&v.some(x=>x.id==='W30'&&x.q===53&&x.c.length===4&&x.c.includes('Cubos:7'))&&v.some(x=>x.id==='FIL'));
  const ex=(await col(p,'os')).filter(x=>x.o&&/Itens retirados/.test(x.o.aconteceu||''));R(k+'nao cria OS de itens retirados',ex.length,ex.length===0);
  await p.evaluate(()=>__T().formOSEdit('o275'));await W(p,700);L=await linhas(p);R(k+'corretiva antiga: uma linha com "Escolher ›"',L,L.length===1&&L[0].c==='Escolher ›'&&L[0].q==='10');
  await p.context().close()}
// OS aberta no mini app mostra o compartimento
{const p=await abre(MEC,390);await p.evaluate(()=>__T().openOS('o274'));await W(p,700);const tx=await p.evaluate(()=>[...document.querySelectorAll('#sheet .cmp6-v')].map(x=>x.innerText));
  R('Mini app: OS mostra o compartimento em cada linha de oleo',tx,tx.length===1&&/Eixo traseiro 18 L/.test(tx[0]));await p.context().close()}
// Registrar: So desta vez / Mudar no plano
for(const [osId,eq,bt,esp] of [['o280','MT-02','So desta vez','MOB'],['o281','MT-03','Mudar no plano','URS']]){const p=await abre(ADM,390);await p.evaluate(id=>__T().osRegistrar(id),osId);await W(p,900);
  const rw=await p.evaluate(()=>[...document.querySelectorAll('#c74-l .c74-r.cf')].map(r=>r.innerText.replace(/\s+/g,' ')));R(osId+': oleo diferente do plano vai para Conferir (com o compartimento)',rw[0],rw.filter(x=>/Oleo diferente do plano/.test(x)).length===1&&/Motor/.test(rw[0])&&/Oleo diferente do plano/.test(rw[0]));
  await ck(p,'#c74-l .c74-r.cf');await W(p,300);const bts=await p.evaluate(()=>[...document.querySelectorAll('#c74-l .c74-op button')].map(b=>b.innerText));R(osId+': pergunta So desta vez / Mudar no plano',bts,bts[0]==='So desta vez'&&bts[1]==='Mudar no plano');
  if(osId==='o280')await p.screenshot({path:'/tmp/i109_reg.png'});
  await p.evaluate(t=>{const b=[...document.querySelectorAll('#c74-l .c74-op button')].find(x=>x.innerText===t);b.click()},bt);await W(p,300);
  await p.evaluate(()=>{for(const r of [...document.querySelectorAll('#c74-l .c74-r.cf')]){r.click();const b=[...document.querySelectorAll('#c74-l .c74-op button')].find(x=>/Nao trocou/.test(x.innerText));if(b)b.click()}});await W(p,300);
  await ck(p,'#sheet .hd-pri');await W(p,1500);const e=await doc(p,'equipamentos/'+eq),m1=e.itens.find(i=>i.pid==='m1');
  const tr=(await col(p,'trocas')).find(x=>x.os===osId);
  R(osId+': '+bt+' = motor conta como trocado e plano fica com '+esp,{m1:m1.estoqueId,h:m1.ultimaH,it:tr&&tr.itens.map(i=>i.pid+':'+i.estoqueId+':'+i.qtd)},m1.ultimaH===2000&&m1.estoqueId===esp&&!!tr&&tr.itens.some(i=>i.pid==='m1'&&i.estoqueId==='URS'&&i.qtd===15));
  const eqv=await doc(p,'config/equivalencias');R(osId+': nao cria equivalencia',eqv,!(eqv.pares||[]).length);
  await p.context().close()}
R('Sem erros na pagina',errs,errs.length===0);console.log(`\n${nok} ok, ${nfa} falhas`);await b.close();process.exit(nfa?1:0)})();
