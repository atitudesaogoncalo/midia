// Guarda o app no celular. Com internet busca a versão nova; sem internet usa a salva.
const C='midia-10',A=['./','dados.json','conta.js','manifest.webmanifest','archivo.woff2','icone-192.png'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(A)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C&&x.startsWith('midia-')).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
 const chave=e.request.mode=='navigate'?'./':u.origin+u.pathname;
 e.respondWith((async()=>{
  const c=await caches.open(C),salvo=await c.match(chave);
  if(salvo&&/\.(woff2|png)$/.test(u.pathname))return salvo;
  const rede=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)e.waitUntil(c.put(chave,r.clone()));return r});
  if(!salvo)return rede;
  const antigo=async()=>{const h=new Headers(salvo.headers);h.set('x-salvo','1');return new Response(await salvo.blob(),{headers:h})};
  return Promise.race([rede.then(r=>r.ok?r:antigo()).catch(antigo),new Promise(r=>setTimeout(r,3500)).then(antigo)]);
 })());
});
