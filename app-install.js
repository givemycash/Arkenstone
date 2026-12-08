// Установка на экран «Домой» (iOS и Android)
// (часть приложения «Premium Finance», порядок загрузки см. в index.html и NOTES.md)

// ---------- install: Add to Home Screen ----------
const UA=navigator.userAgent,IOS=/iPad|iPhone|iPod/.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),SECURE=!!window.isSecureContext;
const STANDALONE=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;
let deferredInstall=null,justInstalled=false;
if(STANDALONE())document.documentElement.classList.add('standalone');
function syncInstall(){const hide=STANDALONE()||justInstalled;document.querySelectorAll('[data-install]').forEach(b=>b.style.display=hide?'none':'')}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e});
addEventListener('appinstalled',()=>{deferredInstall=null;justInstalled=true;syncInstall();if($('dInst').open)closeM($('dInst'));toast('Приложение установлено ✓')});
function instHTML(){
 const card=(i,t,m,st)=>`<div class="nt" style="${st||''}"><div class="ni">${i}</div><div><b>${t}</b><span>${m}</span></div></div>`,
  SH='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px"><path d="M12 15V3M8 7l4-4 4 4M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/></svg>',
  bad='border-color:rgba(255,107,125,.4)';
 if(STANDALONE())return card('✅','Уже установлено','Вы открыли приложение с экрана «Домой».','border-color:rgba(61,220,151,.4)');
 let h='';
 if(location.protocol=='file:')h+=card('⚠️','Откройте по ссылке','Сейчас страница открыта как локальный файл. Разместите приложение на сайте с HTTPS и откройте ссылку в Safari — тогда его можно добавить на экран.',bad);
 else if(!SECURE)h+=card('⚠️','Нет HTTPS','Без защищённого соединения не работают офлайн-режим, шифрование и Face ID. Лучше открывать приложение по https://.',bad);
 if(IOS){
  if(!/Safari/.test(UA))h+=card('🧭','Откройте в Safari','В этом окне (например, внутри Telegram или Instagram) установка недоступна. Откройте ссылку в браузере Safari.',bad);
  h+=card('1️⃣','Нажмите «Поделиться»',`Кнопка ${SH} в панели Safari. В iOS 26 она может быть в меню «⋯».`)
   +card('2️⃣','Выберите «На экран „Домой“»','Прокрутите список действий вниз и нажмите «На экран „Домой“».')
   +card('3️⃣','Нажмите «Добавить»','Если есть переключатель «Открывать как веб-приложение» — оставьте его включённым. Иконка появится на рабочем экране.');
 }else if(deferredInstall){
  h+='<button class="btn p" id="inst-go" style="width:100%;margin-bottom:12px">Установить приложение</button>';
 }else{
  h+=card('📲','Установка из браузера','Chrome / Edge: значок установки в адресной строке или меню ⋮ → «Установить приложение». Safari на Mac: Файл → «Добавить в Dock». На iPhone откройте эту страницу в Safari.');
 }
 if(S.transactions.length)h+=card('💾','Сначала сохраните данные','Safari и приложение на экране «Домой» хранят данные отдельно. Сделайте копию здесь, а в установленном приложении импортируйте её: Обзор → Данные → Импорт.','border-color:rgba(232,194,122,.4);background:rgba(232,194,122,.06)')+'<button class="btn" data-exp="json" style="width:100%">⬇︎ Сохранить резервную копию (JSON)</button>';
 return h}
function openInstall(){if($('dInst').open)return;$('inst-b').innerHTML=instHTML();$('dInst').showModal();hap(5)}
async function doInstall(){const d=deferredInstall;if(!d)return;deferredInstall=null;try{d.prompt();await d.userChoice}catch(e){}closeM($('dInst'))}
function maybeHint(){if(!IOS||STANDALONE()||!SECURE||document.querySelector('dialog[open]'))return;try{if(localStorage.getItem('pfInstHint'))return;localStorage.setItem('pfInstHint','1')}catch(e){return}openInstall()}
syncInstall();
