// Безопасность: PIN, шифрование AES-GCM, Face ID (WebAuthn), автоблокировка
// (часть приложения «Premium Finance», порядок загрузки см. в index.html и NOTES.md)

// ---------- security: PIN + AES-GCM encryption + biometrics (WebAuthn PRF) ----------
const CRY={key:null},sleep=ms=>new Promise(r=>setTimeout(r,ms));
const b64=u=>{let t='';for(let i=0;i<u.length;i+=8192)t+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(t)},ub=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)),rnd=n=>crypto.getRandomValues(new Uint8Array(n));
const getSec=()=>{try{return JSON.parse(localStorage.getItem(K+'sec')||'null')}catch(e){return null}},setSec=o=>localStorage.setItem(K+'sec',JSON.stringify(o));
const kek=async(pin,salt,it)=>crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:it,hash:'SHA-256'},await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['wrapKey','unwrapKey']);
const wrapK=async(dek,k)=>{const iv=rnd(12);return{iv:b64(iv),ct:b64(new Uint8Array(await crypto.subtle.wrapKey('raw',dek,k,{name:'AES-GCM',iv})))}};
const unwrapK=(w,k)=>crypto.subtle.unwrapKey('raw',ub(w.ct),k,{name:'AES-GCM',iv:ub(w.iv)},{name:'AES-GCM'},true,['encrypt','decrypt']);
const unwrapPin=async(sec,pin)=>unwrapK(sec.w,await kek(pin,ub(sec.salt),sec.it));
const enc=async(dek,t)=>{const iv=rnd(12);return{v:1,iv:b64(iv),ct:b64(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},dek,new TextEncoder().encode(t))))}};
const dec=async(dek,e)=>new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub(e.iv)},dek,ub(e.ct)));
let wq=Promise.resolve();
function put(){const snap=JSON.stringify(S);if(!CRY.key){localStorage.setItem(K,snap);return}
 wq=wq.then(async()=>localStorage.setItem(K,JSON.stringify(await enc(CRY.key,snap)))).catch(()=>alert('Не удалось сохранить данные'))}
// PIN pad (dialog => always above other dialogs)
let pinRes=null,pinBuf='',pinOpt={};
$('lk-kp').innerHTML=[1,2,3,4,5,6,7,8,9].map(n=>`<button data-k="${n}">${n}</button>`).join('')+'<button class="z" id="lk-b" aria-label="Биометрия">👆</button><button data-k="0">0</button><button class="z" data-kb aria-label="Стереть">⌫</button>';
$('lk-i').innerHTML=ico3d('saving','lk');$('lock').addEventListener('cancel',e=>e.preventDefault());
const lkDots=()=>{$('lk-d').innerHTML=Array.from({length:6},(_,i)=>`<i class="${i<pinBuf.length?'on':''}"></i>`).join('')},lkS=t=>$('lk-s').textContent=t,hideLock=()=>{const L=$('lock');L.classList.remove('wait');if(L.open)L.close()};
function askPin(title,sub,opt={}){pinBuf='';pinOpt=opt;const L=$('lock');if(!L.open)L.showModal();L.classList.remove('wait');$('lk-t').textContent=title;lkS(sub||'');$('lk-x').style.display=opt.nocancel?'none':'';$('lk-b').style.visibility=opt.bio?'visible':'hidden';lkDots();if(opt.until)lkWait(opt.until);
 return new Promise(r=>{pinRes=r;if(opt.autobio)setTimeout(lkBio,450)})}
function lkKey(d){if(!pinRes||pinBuf.length>=6||$('lock').classList.contains('wait'))return;pinBuf+=d;hap(6);lkDots();if(pinBuf.length==6){const p=pinBuf,r=pinRes;pinRes=null;setTimeout(()=>r({pin:p}),140)}}
const lkBack=()=>{if(pinRes){pinBuf=pinBuf.slice(0,-1);lkDots()}};
function lkShake(m){lkS(m);const d=$('lk-d');d.classList.remove('sh');void d.offsetWidth;d.classList.add('sh');hap([40,30,40])}
function lkWait(until){const L=$('lock');L.classList.add('wait');const t=setInterval(()=>{const n=Math.ceil((until-Date.now())/1000);if(n<=0){clearInterval(t);L.classList.remove('wait');lkS('')}else lkS(`Слишком много попыток. Подождите ${n} с`)},250)}
async function lkBio(){if(!pinRes||!pinOpt.bio)return;const d=await bioUnlock();if(d&&pinRes){const r=pinRes;pinRes=null;r({dek:d})}}
$('lock').addEventListener('click',e=>{let x;if(x=e.target.closest('[data-k]'))lkKey(x.dataset.k);else if(e.target.closest('[data-kb]'))lkBack();else if(e.target.closest('#lk-b'))lkBio();else if(e.target.closest('#lk-x')){const r=pinRes;pinRes=null;hideLock();r&&r(null)}});
addEventListener('keydown',e=>{if(!$('lock').open||!pinRes)return;if(/^\d$/.test(e.key))lkKey(e.key);else if(e.key=='Backspace')lkBack()});
// biometrics
const prfKey=async o=>crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(32),info:new TextEncoder().encode('pf-bio')},await crypto.subtle.importKey('raw',o,'HKDF',false,['deriveKey']),{name:'AES-GCM',length:256},false,['wrapKey','unwrapKey']);
async function bioEnable(){const sec=getSec();try{const cred=await navigator.credentials.create({publicKey:{challenge:rnd(32),rp:{name:'Premium Finance'},user:{id:rnd(16),name:'owner',displayName:'Владелец'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required'},extensions:{prf:{}},timeout:60000}});
 const e1=cred.getClientExtensionResults();if(!(e1.prf&&e1.prf.enabled))throw 0;const salt=rnd(32),as=await navigator.credentials.get({publicKey:{challenge:rnd(32),allowCredentials:[{type:'public-key',id:cred.rawId}],userVerification:'required',extensions:{prf:{eval:{first:salt}}},timeout:60000}}),r=as.getClientExtensionResults(),out=r.prf&&r.prf.results&&r.prf.results.first;if(!out)throw 0;
 sec.bio={id:b64(new Uint8Array(cred.rawId)),salt:b64(salt),w:await wrapK(CRY.key,await prfKey(out))};setSec(sec);toast('Биометрия включена 👆')}catch(e){toast('Биометрия недоступна в этом браузере или на этом сайте (нужен HTTPS)')}}
async function bioUnlock(){const sec=getSec();if(!sec||!sec.bio)return null;try{const as=await navigator.credentials.get({publicKey:{challenge:rnd(32),allowCredentials:[{type:'public-key',id:ub(sec.bio.id)}],userVerification:'required',extensions:{prf:{eval:{first:ub(sec.bio.salt)}}},timeout:60000}}),r=as.getClientExtensionResults(),out=r.prf&&r.prf.results&&r.prf.results.first;return out?await unwrapK(sec.bio.w,await prfKey(out)):null}catch(e){return null}}
// settings flows
async function verifyPin(sec){for(;;){const r=await askPin('Введите текущий PIN','');if(!r)return false;try{lkS('Проверка…');await unwrapPin(sec,r.pin);return true}catch(e){lkShake('Неверный PIN');await sleep(700)}}}
async function newPin(){const a=await askPin('Придумайте PIN','6 цифр');if(!a)return null;const b=await askPin('Повторите PIN','');if(!b)return null;if(a.pin!==b.pin){lkShake('PIN не совпал');await sleep(900);hideLock();toast('PIN не совпал');return null}return a.pin}
const secBack=async()=>{hideLock();await sleep(150);openSec()};
async function secAct(a){const sec=getSec();
 if(a=='lock')return location.reload();
 closeM($('dSec'));await sleep(290);
 if(a=='on'){if(!window.crypto||!crypto.subtle){toast('Для шифрования нужен защищённый контекст (HTTPS)');return openSec()}
  const pin=await newPin();if(!pin)return openSec();lkS('Шифрование…');
  try{const dek=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt','decrypt']),salt=rnd(16),it=600000,w=await wrapK(dek,await kek(pin,salt,it)),env=await enc(dek,JSON.stringify(S));localStorage.setItem(K,JSON.stringify(env));setSec({v:1,salt:b64(salt),it,w,auto:60});CRY.key=dek;toast('Защита включена 🔒')}catch(e){toast('Не удалось включить защиту')}return secBack()}
 if(a=='chg'){if(!await verifyPin(sec))return openSec();const pin=await newPin();if(!pin)return openSec();lkS('Сохранение…');const salt=rnd(16),it=600000;setSec({...sec,salt:b64(salt),it,w:await wrapK(CRY.key,await kek(pin,salt,it))});toast('PIN изменён');return secBack()}
 if(a=='off'){if(!await verifyPin(sec))return openSec();localStorage.setItem(K,JSON.stringify(S));localStorage.removeItem(K+'sec');localStorage.removeItem(K+'tries');CRY.key=null;toast('Защита отключена');return secBack()}
 if(a=='bio'){if(sec.bio){delete sec.bio;setSec(sec);toast('Биометрия отключена')}else await bioEnable();return openSec()}}
function secHTML(){const sec=getSec();
 if(!sec)return'<p class="mu sm" style="font-weight:500;margin-bottom:14px;line-height:1.5">PIN из 6 цифр защитит вход, а данные на устройстве будут зашифрованы (AES-256). Если забыть PIN, данные не восстановить, поэтому делайте резервную копию JSON.</p><button class="btn p" style="width:100%" data-sec="on">🔒 Включить защиту</button>';
 return`<div class="f"><label>Автоблокировка</label><select id="sec-auto">${[[0,'Сразу при сворачивании'],[30,'Через 30 секунд'],[60,'Через 1 минуту'],[300,'Через 5 минут']].map(([v,l])=>`<option value="${v}" ${(sec.auto??60)==v?'selected':''}>${l}</option>`).join('')}</select></div>
 <button class="btn" style="width:100%;margin-bottom:10px" data-sec="bio">${sec.bio?'👆 Отключить биометрию':'👆 Включить Face ID / отпечаток'}</button><button class="btn" style="width:100%;margin-bottom:10px" data-sec="chg">🔑 Сменить PIN</button><button class="btn" style="width:100%;margin-bottom:10px" data-sec="lock">🔒 Заблокировать сейчас</button><button class="btn d" data-sec="off">Отключить защиту</button>`}
function openSec(){$('sec-b').innerHTML=secHTML();$('dSec').showModal()}
$('sec-b').onchange=e=>{if(e.target.id=='sec-auto'){const s=getSec();s.auto=+e.target.value;setSec(s)}};
$('psec').onclick=()=>{closeM($('dPro'));setTimeout(openSec,270)};
// auto-lock
let hidAt=0;document.addEventListener('visibilitychange',()=>{const sec=getSec();if(!sec||!CRY.key)return;if(document.hidden)hidAt=Date.now();else if(hidAt&&(Date.now()-hidAt)/1000>=(sec.auto??60))location.reload()});
