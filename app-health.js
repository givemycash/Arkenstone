// Состояние приложения: версия и проверка обновлений, постоянное хранилище, напоминание о резервной копии
// (часть приложения «Premium Finance», порядок загрузки см. в index.html и NOTES.md)

let STORE={persisted:null},newVer=null,lastChk=0;
const ago=ms=>{const d=Math.floor((Date.now()-ms)/864e5);return d<=0?'сегодня':d==1?'вчера':`${d} ${plural(d,'день','дня','дней')} назад`};
// пора ли напомнить о копии: раз в N дней (настройка), если копии ещё не было — когда накопилось 5+ операций
function backupDue(){const e=+S.backupEvery;if(!e||!S.transactions.length)return false;if(!S.lastBackup)return S.transactions.length>=5;return Date.now()-S.lastBackup>e*864e5}
const backupText=()=>(S.lastBackup?`Последняя копия: ${ago(S.lastBackup)}.`:'Резервная копия ещё не делалась.')+' Нажмите «Экспорт JSON» в разделе «Данные» и сохраните файл в «Файлы» или iCloud.';

function healthRender(){const el=$('hl');if(!el)return;
 el.innerHTML=`<div class="hr"><span>Версия</span><b>${esc(APP_VERSION)}</b></div>
 <div class="hr${backupDue()?' warn':''}"><span>Резервная копия</span><b>${S.lastBackup?ago(S.lastBackup):'не делалась'}</b></div>
 <div class="hr"><span>Хранилище</span><b>${STORE.persisted===true?'защищено ✓':STORE.persisted===false?'обычное · делайте копии':'—'}</b></div>`;
 const s=$('bk-every');if(s&&+s.value!==+S.backupEvery)s.value=S.backupEvery;
 const er=errLog();if(er.length)el.insertAdjacentHTML('beforeend',`<div class="hr warn"><span>Журнал ошибок: ${er.length}</span><b><button class="lnk" data-errcopy>Скопировать</button> <button class="lnk" data-errclear>Очистить</button></b></div>`)}
// журнал ошибок: ловит inline-скрипт в index.html. Нужен, чтобы быстро найти причину сбоя
const errLog=()=>{try{return JSON.parse(localStorage.getItem('pfErr')||'[]')}catch(e){return[]}};
document.addEventListener('click',e=>{if(e.target.closest('[data-errcopy]')){const t=errLog().map(x=>`${new Date(x.t).toISOString().slice(0,16)} v${x.v} ${x.m} | ${x.u}`).join('\n');(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Скопировано, пришлите мне'),()=>prompt('Скопируйте текст:',t))}
 if(e.target.closest('[data-errclear]')){try{localStorage.removeItem('pfErr')}catch(_){}healthRender();toast('Журнал очищен')}});
// перерисовываем блок вместе с главным render()
const _renderBase=render;render=function(){_renderBase();healthRender()};

// ---------- обновления ----------
// Сравниваем версию в app-core.js на сервере с запущенной. Запрос идёт мимо service worker (заголовок X-Check) и не кэшируется.
async function checkUpdate(manual){
 if(!/^https?:$/.test(location.protocol)){if(manual)toast('Проверка обновлений доступна только на сайте');return}
 lastChk=Date.now();
 try{const r=await fetch('app-core.js',{cache:'no-store',headers:{'X-Check':'1'}});if(!r.ok)throw 0;
  const m=(await r.text()).match(/APP_VERSION\s*=\s*'([^']+)'/);if(!m)throw 0;
  if(m[1]!==APP_VERSION){newVer=m[1];showUpd()}else if(manual)toast('У вас последняя версия '+APP_VERSION+' ✓')}
 catch(e){if(manual)toast('Не удалось проверить: нет связи')}
 try{const reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(reg)reg.update()}catch(e){}}
// «Обновить»: стираем офлайн-кэш (данные не трогаем) и перезагружаем, файлы подтянутся заново
async function applyUpdate(){try{const k=await caches.keys();await Promise.all(k.map(x=>caches.delete(x)))}catch(e){}location.reload()}
function showUpd(){let u=$('upd');if(!u){u=document.createElement('div');u.id='upd';u.setAttribute('role','status');u.innerHTML='<span></span><button type="button">Обновить</button>';document.body.appendChild(u);u.querySelector('button').onclick=applyUpdate}
 u.firstChild.textContent='Новая версия '+newVer;requestAnimationFrame(()=>u.classList.add('on'))}

if($('upd-btn'))$('upd-btn').onclick=()=>checkUpdate(true);
if($('bk-every'))$('bk-every').onchange=e=>{S.backupEvery=+e.target.value;save()};

// запуск после boot(): защита хранилища, напоминание, проверка обновлений
async function healthInit(){
 try{if(navigator.storage&&navigator.storage.persisted){STORE.persisted=await navigator.storage.persisted();if(!STORE.persisted&&navigator.storage.persist)STORE.persisted=await navigator.storage.persist()}}catch(e){}
 healthRender();
 if(backupDue()){const k='pfBkToast',d=today();let seen;try{seen=localStorage.getItem(k)}catch(e){}if(seen!=d){try{localStorage.setItem(k,d)}catch(e){}setTimeout(()=>toast('💾 Пора сохранить резервную копию'),1800)}}
 setTimeout(()=>checkUpdate(false),12000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastChk>6e5)checkUpdate(false)});
 addEventListener('online',()=>checkUpdate(false))}
