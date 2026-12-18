const V="kira-v15";
const F=["./","index.html","style.css","config.js","manifest.webmanifest","js/app.js","js/extra.js","js/online.js","js/palavras.js","js/roleta.js","novos.css","js/duelo.js","js/tabuleiros.js","js/cartas.js","js/cartas3d.js","js/cartas-mesa.js","js/blocos.js","js/mural.js","img/roleta-hub.png","img/kira.jpg","img/alvo.jpg","img/foto0.jpg","img/foto1.jpg","img/foto2.jpg","img/foto3.jpg","img/icon-192.png","img/icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// rede primeiro (atualizações chegam logo), cache quando não há internet
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);
 if(e.request.method!=="GET"||u.origin!==location.origin||u.pathname.includes("/api/"))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
