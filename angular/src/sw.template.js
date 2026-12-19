/* Public app shell only. No external images, user data, or network APIs are cached. */
const CACHE='dantas-angular-__CACHE_VERSION__';
const SHELL=__PUBLIC_SHELL__;
self.addEventListener('install',event=>{
  // Precache the public app after initial render; route code is still lazy executed.
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>(k.startsWith('dantas-shell-')||k.startsWith('dantas-angular-'))&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
  const url=new URL(request.url);
  const matching=SHELL.find(p=>new URL(p,self.registration.scope).pathname===url.pathname);
  if(!matching)return;
  // Network-first for navigation and data. Versioned assets are cache-first.
  const cached=()=>caches.open(CACHE).then(cache=>cache.match(new URL(matching,self.registration.scope)));
  if(/\.(js|css|svg)$/.test(url.pathname)){
    event.respondWith(cached().then(response=>response||fetch(request)));
  }else{
    event.respondWith(fetch(request).catch(()=>cached().then(response=>response||Response.error())));
  }
});
