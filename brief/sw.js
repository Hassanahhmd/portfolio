const scopeURL=self.registration.scope;
const prefix='design-scape:'+scopeURL+':';
const version=prefix+'105d1ec98fdb4ad18c384caec41391a7';
const page=new URL('index.html',scopeURL).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const result=await fetch(page,{cache:'reload'});
 if(!result.ok)throw Error('Page unavailable');
 await (await caches.open(version)).put(page,result);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||req.mode!=='navigate')return;
 const url=new URL(req.url);url.search='';url.hash='';
 if(url.href!==scopeURL&&url.href!==page)return;
 event.respondWith((async()=>{
  const cache=await caches.open(version);
  try{const response=await fetch(req);if(response.ok)return response}catch{}
  return (await cache.match(page))||Response.error()
 })())
});