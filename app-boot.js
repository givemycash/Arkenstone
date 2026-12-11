// Запуск приложения: boot(), регистрация service worker. ДОЛЖЕН ЗАГРУЖАТЬСЯ ПОСЛЕДНИМ
// (часть приложения «Premium Finance», порядок загрузки см. в index.html и NOTES.md)

// boot
const trG=()=>{try{return JSON.parse(localStorage.getItem(K+'tries')||'{}')}catch(e){return{}}};
async function boot(){window.__ready=true;const sec=getSec();if(sec&&!localStorage.getItem(K)){localStorage.removeItem(K+'sec');return(load(),render())}
 if(!sec){load();render();return}
 for(;;){const t=trG(),w=t.until>Date.now()?t.until:0,r=await askPin('Введите PIN','',{nocancel:1,bio:!!sec.bio,autobio:!!sec.bio&&!w,until:w});
  try{lkS('Проверка…');const dek=r.dek||await unwrapPin(sec,r.pin),pt=await dec(dek,JSON.parse(localStorage.getItem(K)));CRY.key=dek;localStorage.removeItem(K+'tries');hideLock();load(JSON.parse(pt));render();return}
  catch(e){const n=(t.n||0)+1;localStorage.setItem(K+'tries',JSON.stringify({n,until:n>=5?Date.now()+Math.min(300,30*2**(n-5))*1000:0}));lkShake(n>=5?'Слишком много попыток':'Неверный PIN');await sleep(700)}}}

if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
boot().then(()=>{setTimeout(maybeHint,2500);healthInit()});
