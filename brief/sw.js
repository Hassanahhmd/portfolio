const scopeURL=self.registration.scope;
const prefix='design-scape:'+scopeURL+':';
const version=prefix+'90f017bd0be54700b538388c687728b7';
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
 if(req.method!=='GET')return;
 const url=new URL(req.url);url.search='';url.hash='';
 if(url.href!==scopeURL&&url.href!==page&&!url.href.startsWith(scopeURL+'assets/'))return;
 event.respondWith((async()=>{
  const cache=await caches.open(version);
  if(url.pathname.includes('/assets/')){
   const cached=await cache.match(req);if(cached)return cached;
   const response=await fetch(req);if(response.ok)await cache.put(req,response.clone()).catch(()=>{});return response
  }
  try{const response=await fetch(req);if(response.ok)return response}catch{}
  return (await cache.match(page))||Response.error()
 })())
});