'use strict';
const scope = self.registration.scope;
const cacheName = 'clashroom-share-v1-' + new URL(scope).pathname;
const shell = new URL('index.html', scope).href;
const assets = ['index.html','app.webmanifest','app.js','app.css','sources.js','icon-192.png','icon-512.png'].map(f=>new URL(f,scope).href);
self.addEventListener('install', event => event.waitUntil((async()=>{
  const cache = await caches.open(cacheName);
  await cache.addAll(assets);
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
async function receive(request) {
  const cache = await caches.open(cacheName);
  const base = await cache.match(shell);
  if (!base) return new Response('Open ClashRoom again online, then share again.',{status:503});
  let item = {};
  try {
    const fields = await request.formData();
    for (const name of ['text','title','url']) {
      const value = fields.get(name);
      if (typeof value !== 'string') continue;
      if (value.length > 12000) {item={tooLong:true};break;}
      item[name]=value;
    }
  } catch {item = {invalid:true};}
  // Embed only encoded data in the private response. Never cache the POST or relay it.
  const data = encodeURIComponent(JSON.stringify(item));
  const html = (await base.text()).replace('data-incoming=""','data-incoming="'+data+'"');
  return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
}
self.addEventListener('fetch',event=>{
  const req = event.request;
  const target = new URL('receive',scope).href;
  if (req.url===target && req.method==='POST') {
    event.respondWith(receive(req));
    return;
  }
  if (req.method!=='GET') return;
  const file = req.url===scope || req.url===target ? shell : req.url;
  if (!assets.includes(file)) return;
  event.respondWith((async()=> (await (await caches.open(cacheName)).match(file)) || fetch(file))());
});
