// Service worker: офлайн-режим.
// ВАЖНО: при добавлении НОВОГО файла в проект впишите его в CORE ниже.
// Версию V менять нужно только если требуется принудительно сбросить старый кэш.
const V='pf-v4';
const CORE=[
  './','index.html','styles.css','manifest.webmanifest',
  'app-core.js','app-render.js','app-forms.js','app-events.js','app-calendar.js','app-ui.js',
  'app-goals.js','app-data.js','app-chart.js','app-banks.js','app-cards.js','app-security.js','app-install.js','app-boot.js',
  'icon-192.png','icon-512.png','apple-touch-icon.png'
];
const FONTS=/(^|\.)fonts\.(googleapis|gstatic)\.com$/;

// Не падаем целиком, если один из файлов не нашёлся
self.addEventListener('install',e=>e.waitUntil(
  caches.open(V).then(c=>Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>null)))).then(()=>self.skipWaiting())
));
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())
));

const keep=(r,x)=>{if(x&&(x.ok||x.type==='opaque')){const c=x.clone();caches.open(V).then(h=>h.put(r,c))}return x};

self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);

  // Страница и свои файлы: сначала сеть (с проверкой свежести, таймаут 4 с), без связи — из кэша.
  // Так страница и скрипты всегда одной версии, а после обновления на GitHub всё подтягивается сразу.
  if(u.origin===location.origin){
    e.respondWith((async()=>{
      let x;
      try{x=await Promise.race([fetch(r,{cache:'no-cache'}),new Promise((_,no)=>setTimeout(no,4000))])}catch(_){}
      if(x&&x.ok)return keep(r,x);
      const m=(await caches.match(r,{ignoreSearch:true}))||(r.mode==='navigate'&&(await caches.match('index.html')));
      return m||x||Response.error();
    })());
    return;
  }

  // Шрифты: из кэша, обновляем в фоне
  if(FONTS.test(u.hostname)){
    e.respondWith(caches.match(r).then(m=>{
      const n=fetch(r).then(x=>keep(r,x)).catch(()=>m||Response.error());
      e.waitUntil(n.catch(()=>null));
      return m||n;
    }));
  }
});
