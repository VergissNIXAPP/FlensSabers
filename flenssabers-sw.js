const CACHE = 'flenssabers-apps-v2026-12-final2';
const CORE = [
  "./members.html",
  "./styles.css",
  "./site.js",
  "./members-pwa.js",
  "./members-live.js",
  "./live-data.js",
  "./remote-config.js",
  "./members.webmanifest",
  "./images/logo.png",
  "./images/logo-ui.webp",
  "./images/logo-ui.webp?v=20261211-logo5",
  "./images/logo.png?v=20261211-logo5",
  "./images/team.webp",
  "./images/team.png",
  "./images/psv.png",
  "./images/shop/product-placeholder.webp",
  "./icons/members-app-192.png",
  "./icons/members-app-512.png",
  "./trainer.html",
  "./trainer.js",
  "./trainer.webmanifest",
  "./icons/trainer-app-192.png",
  "./icons/trainer-app-512.png",
  "./next-generation.css?v=20261211-final2"
];
const urls = new Set(CORE.map(f=>new URL(f,self.location.href).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>/^(flenssabers-members-|flenssabers-trainer-|flenssabers-apps-)/.test(k)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url); if(req.method!=='GET'||u.origin!==self.location.origin)return;
 const appPage=/\/(members|trainer)\.html$/.test(u.pathname);
 if(req.mode==='navigate'&&appPage){event.respondWith(fetch(req).then(async r=>{if(r.ok){const c=await caches.open(CACHE);await c.put(req,r.clone());}return r;}).catch(async()=>await caches.match(req)||await caches.match(new URL(u.pathname,self.location.origin).href)||Response.error()));return;}
 if(req.mode==='navigate'||!urls.has(u.href))return;
 event.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(req);if(hit)return hit;const r=await fetch(req);if(r.ok)await c.put(req,r.clone());return r;}));
});
