self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():clients.openWindow('./')))});
/* 離線開啟：有網路用最新版，沒網路用快取 */
const C='ditto-own-v7';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','style.css','app.js','reverse/bridge.js','reverse/reverse-cards.js','reverse/reverse.css','desk/home.js','desk/ditto-install.js','desk/desk.css','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','milk.js','chatfx.js','twitto/bridge.js','twitto/ditto-fanlib.js','twitto/ditto-twitter.js','twitto/twitto.css','fa/css/all.min.css','fa/webfonts/fa-solid-900.woff2','fa/webfonts/fa-regular-400.woff2','manifest.json','apple-touch-icon.png'])))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x}).catch(()=>caches.match(r,{ignoreSearch:true})))});
