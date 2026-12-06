const V='pf-v3';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
const FONTS=/(^|\.)fonts\.(googleapis|gstatic)\.com$/;

// Не падаем целиком, если один из файлов не нашёлся (например, './' на некоторых хостингах)
self.addEventListener('install',e=>e.waitUntil(
  caches.open(V).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>null)))).then(()=>self.skipWaiting())
));
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())
));

const keep=(r,x)=>{if(x&&(x.ok||x.type==='opaque')){const c=x.clone();caches.open(V).then(h=>h.put(r,c))}return x};

self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);

  // Страница: сначала сеть (с таймаутом 4 с), при отсутствии связи — из кэша
  if(r.mode==='navigate'){
    e.respondWith((async()=>{
      let x;
      try{x=await Promise.race([fetch(r),new Promise((_,no)=>setTimeout(no,4000))])}catch(_){}
      if(x&&x.ok)return keep(r,x);
      return (await caches.match(r,{ignoreSearch:true}))||(await caches.match('index.html'))||x||Response.error();
    })());
    return;
  }

  // Статика и шрифты: из кэша, обновляем в фоне
  if(u.origin===location.origin||FONTS.test(u.hostname)){
    e.respondWith(caches.match(r).then(m=>{
      const n=fetch(r).then(x=>keep(r,x)).catch(()=>m||Response.error());
      e.waitUntil(n.catch(()=>null));
      return m||n;
    }));
  }
});
