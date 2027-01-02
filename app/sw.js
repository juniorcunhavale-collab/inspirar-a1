// Service worker simples: o app sempre busca a versão nova na internet; se estiver sem rede, usa a cópia guardada.
const C='inspirar-v25';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  // A página de entrada abre na hora pela cópia guardada (tela da logo) e se atualiza por trás; o resto continua vindo da internet primeiro.
  if(r.mode==='navigate'&&new URL(r.url).pathname===new URL('./',self.registration.scope).pathname){
    const nova=fetch(r).then(res=>{if(res.status===200&&!res.redirected){const cp=res.clone();return caches.open(C).then(c=>c.put('./',cp)).catch(()=>{}).then(()=>res)}return res});
    e.waitUntil(nova.catch(()=>{}));e.respondWith(caches.open(C).then(c=>c.match('./')).then(g=>g||nova));return}
  e.respondWith(fetch(/^(script|style)$/.test(r.destination)?new Request(r,{cache:'no-cache'}):r).then(res=>{if(res.status===200){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}return res}).catch(()=>caches.match(r)));
});

// Avisos: aula, tarefa e recado do professor.
self.addEventListener('push',e=>{let m={};try{m=e.data.json()}catch(x){}
  e.waitUntil(self.registration.showNotification(m.title||'Inspirar Idiomas',{body:m.body||'',tag:m.tag,renotify:!!m.tag,icon:'icons/icon-192.png',badge:'icons/selo-96.png',lang:'pt-BR',data:{url:m.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const s=self.registration.scope,u=new URL(e.notification.data&&e.notification.data.url||'./',s);
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(x=>x.url.startsWith(s));if(!c)return self.clients.openWindow(u.href);return c.focus().then(()=>u.search?c.navigate(u.href):0).catch(()=>self.clients.openWindow(u.href))}))});
