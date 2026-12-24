/* 只为让浏览器允许安装；不缓存任何文件，更新网站后立即生效 */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',()=>{});
