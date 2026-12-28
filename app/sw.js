// Service worker simples: o app sempre busca a versão nova na internet; se estiver sem rede, usa a cópia guardada.
const C='inspirar-v14';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  // A página de entrada abre na hora pela cópia guardada (tela da logo) e se atualiza por trás; o resto continua vindo da internet primeiro.
  if(r.mode==='navigate'&&new URL(r.url).pathname===new URL('./',self.registration.scope).pathname){
    const nova=fetch(r).then(res=>{if(res.status===200&&!res.redirected){const cp=res.clone();return caches.open(C).then(c=>c.put('./',cp)).catch(()=>{}).then(()=>res)}return res});
    e.waitUntil(nova.catch(()=>{}));e.respondWith(caches.open(C).then(c=>c.match('./')).then(g=>g||nova));return}
  e.respondWith(fetch(r).then(res=>{if(res.status===200){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}return res}).catch(()=>caches.match(r)));
});
