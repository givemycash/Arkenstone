// Service worker: офлайн-режим и мгновенный запуск.
// ВАЖНО при каждом обновлении: 1) повысить V вместе с APP_VERSION в app-core.js (V = 'pf-' + версия);
// 2) если добавлен НОВЫЙ файл, вписать его в CORE.
// Все файлы кладутся в кэш новой версии целиком, и только потом она включается, поэтому страница и скрипты всегда одной версии.
const V='pf-2.3.0';
const CORE=[
  'index.html','styles.css','manifest.webmanifest',
  'app-core.js','app-render.js','app-forms.js','app-events.js','app-calendar.js','app-ui.js',
  'app-goals.js','app-data.js','app-chart.js','app-budgets.js','app-banks.js','app-cards.js','app-security.js','app-install.js','app-health.js','app-boot.js',
  'font-manrope-cyrillic.woff2','font-manrope-latin.woff2','font-manrope-latin-ext.woff2','font-sora-latin.woff2',
  'icon-192.png','icon-512.png','apple-touch-icon.png'
];
// Если какой-то обязательный файл не скачался, установка отменяется и остаётся прежняя версия.
self.addEventListener('install',e=>e.waitUntil(
  caches.open(V).then(c=>Promise.all([...CORE.map(u=>c.add(new Request(u,{cache:'reload'}))),c.add(new Request('./',{cache:'reload'})).catch(()=>null)])).then(()=>self.skipWaiting())
));
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())
));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||r.headers.get('X-Check'))return;            // проверка версии идёт мимо кэша
  if(new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const hit=await caches.match(r,{ignoreSearch:true})||(r.mode==='navigate'&&await caches.match('index.html'));
    if(hit)return hit;
    try{                                                              // нет в кэше (например, после сброса): берём из сети и кладём в кэш
      const x=await fetch(r.mode==='navigate'?new Request('index.html',{cache:'reload'}):new Request(r,{cache:'reload'}));
      if(x.ok){const c=x.clone();caches.open(V).then(h=>h.put(r.mode==='navigate'?'index.html':r,c))}
      return x;
    }catch(_){return Response.error()}
  })());
});
