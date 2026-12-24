// Guarda o app no celular. Com internet busca a versão nova; sem internet (ou com rede lenta) usa a salva.
// Regra que evita tela quebrada: a página inicial guardada e o app.js dela são sempre da MESMA versão.
// Por isso um service worker novo espera a página da versão dele pedir ("ativar") antes de assumir.
const V='%V%',C='midia-v'+V,A=['./','app.js?v='+V,'app.css?v='+V,'manifest.webmanifest','archivo.woff2','icone-192.png'];
addEventListener('message',e=>{const d=e.data||{};if(d.ativar==V||d.ativar=='agora')skipWaiting()});
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(async()=>{
 // Quem vem da versão 11 tem o service worker antigo (cache "midia-10"), que troca a página guardada sem trocar o script.
 // Nesse caso este assume na hora, já com página e script da mesma versão guardados.
 if((await caches.keys()).some(k=>/^midia-\d+$/.test(k)))skipWaiting()})));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C&&x.startsWith('midia-')).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
 const u=new URL(e.request.url),nav=e.request.mode=='navigate';
 if(e.request.method!='GET'||u.origin!=location.origin)return;
 if(e.request.cache=='no-store')return;                    // checagem de versão: passa direto, sem mexer no cache
 if(nav&&!/\/(index\.html)?$/.test(u.pathname))return;     // outro arquivo aberto direto não vira a página inicial
 const chave=nav?'./':u.origin+u.pathname+u.search,fixo=/\.(woff2|png)$/.test(u.pathname)||/^\?v=\d+$/.test(u.search);
 e.respondWith((async()=>{
  const c=await caches.open(C),salvo=await c.match(chave);
  if(salvo&&fixo)return salvo;                              // arquivo com a versão no endereço não muda: cache primeiro
  // a página inicial guardada só é trocada junto com o app.js dela, quando um service worker novo é instalado
  const rede=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok&&!nav){const p=c.put(chave,r.clone());try{e.waitUntil(p)}catch{}}return r});
  if(!salvo)return rede;
  const antigo=async()=>{const h=new Headers(salvo.headers);h.set('x-salvo','1');return new Response(await salvo.blob(),{headers:h})};
  return Promise.race([rede.then(r=>r.ok?r:antigo()).catch(antigo),new Promise(r=>setTimeout(r,3500)).then(antigo)]);
 })());
});
// Notificações: mostra o aviso e abre o app na tela certa.
// O servidor manda no formato declarativo ({web_push:8030,notification:{title,body,navigate,data:{rota}}}): iPhone novo mostra sozinho, sem passar por aqui; os outros aparelhos passam.
addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}const n=d.notification||d.data||d;
 e.waitUntil(registration.showNotification(n.title||'Mídia Atitude SG',{body:n.body||'',icon:'icone-192.png',badge:'icone-192.png',data:{rota:(n.data&&n.data.rota)||(d.data&&d.data.rota)||n.rota||''}}))});
addEventListener('notificationclick',e=>{e.notification.close();const alvo=new URL('./#'+(e.notification.data.rota||'recados'),registration.scope).href;
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(x=>x.url.startsWith(registration.scope));return c?c.navigate(alvo).then(x=>x&&x.focus()):clients.openWindow(alvo)}))});
