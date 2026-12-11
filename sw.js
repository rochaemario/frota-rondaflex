/* Controle de Frota · funcionamento com internet ruim
   Páginas e bibliotecas ficam guardadas no aparelho; os dados sempre vêm do servidor. */
const PFX='frota-',VER=PFX+'d11ef9d27b';
const SHELL=['./','index.html','shim.js','config.js','shim.js?v=d11ef9d27b','config.js?v=d11ef9d27b','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
/* item 87: biblioteca do banco guardada no proprio app (nada de site de fora para abrir); fica entre versoes (o nome tem a versao) */
const LIBS=['lib/supabase-2.45.4.min.js'];
self.addEventListener('install',e=>{e.waitUntil(Promise.all([caches.open(VER).then(c=>c.addAll(SHELL)),
  caches.open('frota-libs').then(async c=>{for(const l of LIBS){if(!(await c.match(l)))await c.add(l)}})]).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VER&&k.startsWith(PFX)&&(PFX!=='frota-'||!k.startsWith('frota-teste-'))&&k!=='frota-arquivos'&&k!=='frota-libs').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  /* item 30: "Procurar atualizacao" confere a versao publicada direto no servidor, sem guardar */
  if(u.origin===location.origin&&u.searchParams.has('vchk'))return;
  /* dados e login: sempre direto no servidor */
  if(/supabase\.co$/.test(u.hostname)&&!u.pathname.includes('/storage/v1/object/public/'))return;
  /* bibliotecas do app (ex.: leitor de codigos): baixadas na 1a vez que forem usadas e guardadas entre versoes (o nome do arquivo tem a versao) */
  if(u.origin===location.origin&&/\/lib\/[^/]+$/.test(u.pathname)){e.respondWith(caches.open('frota-libs').then(async c=>{const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);if(res.ok)c.put(r,res.clone());return res}));return}
  /* fotos e documentos: guardados depois da primeira vez (nunca mudam) */
  if(u.pathname.includes('/storage/v1/object/public/')){e.respondWith(caches.open('frota-arquivos').then(async c=>{const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);if(res.ok)c.put(r,res.clone());return res}));return}
  /* paginas do app: tenta a versao nova por ate 1,5 s; com rede lenta abre na hora a guardada e atualiza em segundo plano (vale na proxima abertura) */
  if(r.mode==='navigate'){const net=fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{if(res.ok){const a=res.clone(),b=res.clone();const ix=/\/(index\.html)?$/.test(u.pathname);caches.open(VER).then(c=>Promise.all([c.put(r,a),ix?c.put('index.html',b):0])).catch(()=>{})}return res});
    e.waitUntil(net.catch(()=>{}));
    e.respondWith((async()=>{const hit=(await caches.match(r))||(/\/(index\.html)?$/.test(u.pathname)?await caches.match('index.html'):null);if(!hit)return net;
      const cn=self.navigator&&self.navigator.connection,lenta=cn&&(cn.saveData||/(^|-)2g$/.test(cn.effectiveType||'')||(cn.rtt&&cn.rtt>=700));
      const res=await Promise.race([net.catch(()=>null),new Promise(ok=>setTimeout(()=>ok(null),lenta?0:1500))]);return res||hit})());return}
  /* item 87: fontes ficam guardadas entre versoes (nao dependem do site de fora a cada versao nova) */
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.open('frota-libs').then(async c=>{const hit=await c.match(r);const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}).catch(()=>hit||Response.error());return hit||net}));return}
  /* bibliotecas e fontes: usa a guardada e atualiza em segundo plano */
  e.respondWith(caches.open(VER).then(async c=>{const hit=await c.match(r);const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}).catch(()=>hit);return hit||net}));
});

/* notificacoes do administrador: chegam mesmo com o app fechado; o toque abre o app na tela certa */
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(_){d={b:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.t||'Controle de Frota',{body:d.b||'',tag:d.tag||undefined,renotify:!!d.tag,icon:'icons/icon-192.png',badge:'icons/icon-192.png',data:{u:d.u||''}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=(e.notification.data||{}).u||'';
  e.waitUntil((async()=>{const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const c of cs){if(c.url.startsWith(self.registration.scope)){c.postMessage({abrir:u});return c.focus()}}
    return self.clients.openWindow(self.registration.scope+(u?'?abrir='+encodeURIComponent(u):''))})())});
