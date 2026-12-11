// Интерфейс и эффекты: тема, приватность, гироскоп, бегущие цифры, 3D-иконки, toast, конфетти
// (часть приложения «Premium Finance», порядок загрузки см. в index.html и NOTES.md)

// ---------- UI: theme / privacy ----------
const persist=()=>{try{put()}catch(e){}};
function applyUI(){document.documentElement.dataset.theme=S.theme=='light'?'light':'dark';try{localStorage.setItem('pfTheme',S.theme=='light'?'light':'dark')}catch(e){}document.body.classList.toggle('priv',!!S.privacy);const m=document.querySelector('meta[name=theme-color]');if(m)m.content=S.theme=='light'?'#F3F0E9':'#07080C'}
$('open-priv').onclick=()=>{S.privacy=!S.privacy;applyUI();persist();hap(10)};
$('open-theme').onclick=()=>{const f=()=>{S.theme=S.theme=='light'?'dark':'light';applyUI();persist()};document.startViewTransition?document.startViewTransition(f):f();hap(10)};
document.addEventListener('visibilitychange',()=>document.body.classList.toggle('shield',document.hidden&&(!!S.privacy||!!getSec())));

// ---------- gyroscope tilt ----------
let tX=0,tY=0,rX=0,rY=0,run=false,b0=null,g0=null,tiltInit=false;const cl1=v=>Math.max(-1,Math.min(1,v));
function tiltGo(){if(run)return;run=true;(function f(){rX+=(tX-rX)*.09;rY+=(tY-rY)*.09;const st=document.documentElement.style;st.setProperty('--rx',(-rX*7).toFixed(2)+'deg');st.setProperty('--ry',(rY*9).toFixed(2)+'deg');st.setProperty('--gx',(rY*50).toFixed(1));if(Math.abs(tX-rX)+Math.abs(tY-rY)>.002)requestAnimationFrame(f);else run=false})()}
function ori(e){if(e.beta==null)return;if(b0==null){b0=e.beta;g0=e.gamma}b0+=(e.beta-b0)*.003;g0+=(e.gamma-g0)*.003;tY=cl1((e.gamma-g0)/25);tX=cl1((e.beta-b0)/25);tiltGo()}
function initTilt(){if(tiltInit)return;tiltInit=true;if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const D=window.DeviceOrientationEvent;
 if(D&&typeof D.requestPermission=='function')D.requestPermission().then(r=>r=='granted'&&addEventListener('deviceorientation',ori)).catch(()=>{});else if(D)addEventListener('deviceorientation',ori)}
document.addEventListener('click',initTilt,{once:true});document.addEventListener('touchend',initTilt,{once:true});
addEventListener('pointermove',e=>{if(e.pointerType!='mouse')return;tY=(e.clientX/innerWidth-.5)*2;tX=(e.clientY/innerHeight-.5)*2;tiltGo()});

// ---------- rolling digits ----------
const RP={};
function roll(el,text){if(!el)return;const prev=RP[el.id||'']||'',pat=t=>t.replace(/\d/g,'0');RP[el.id||'']=text;el.setAttribute('aria-label',text);
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){el.removeAttribute('data-r');el.textContent=text;return}
 const D=[0,1,2,3,4,5,6,7,8,9].map(d=>`<b>${d}</b>`).join('');
 if(el.dataset.r&&pat(prev)==pat(text)){[...text].forEach((c,i)=>{const n=el.children[i];if(/\d/.test(c)){n.firstChild.style.transitionDelay=i*30+'ms';n.firstChild.style.transform=`translateY(${-c*1.15}em)`}});return}
 const init=prev&&pat(prev)==pat(text)?prev:null;el.dataset.r='1';el.innerHTML=[...text].map((c,i)=>/\d/.test(c)?`<span class="od"><i style="${init?`transform:translateY(${-init[i]*1.15}em)`:''}">${D}</i></span>`:`<span class="oc">${c==' '||c=='\u00A0'?'&nbsp;':c}</span>`).join('');
 requestAnimationFrame(()=>requestAnimationFrame(()=>[...text].forEach((c,i)=>{if(/\d/.test(c)){const n=el.children[i].firstChild;n.style.transitionDelay=i*40+'ms';n.style.transform=`translateY(${-c*1.15}em)`}})))}

// ---------- 3D header icons ----------
function ico3d(t,p){const u='k'+t+(p||''),G=(id,a,b,v)=>`<linearGradient id="${u}${id}" x1="0" y1="0" x2="${v?0:1}" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
 if(t=='income'){let c='';[78,62,46].forEach(y=>c+=`<path d="M14 ${y}v11a36 13 0 0 0 72 0V${y}z" fill="url(#${u}d)"/><ellipse cx="50" cy="${y}" rx="36" ry="13" fill="url(#${u}a)"/>`);
  return`<svg viewBox="0 0 100 100"><defs>${G('a','#B5FFDD','#26D18A')}${G('d','#17A56B','#09563A',1)}</defs>${c}<text transform="translate(50 52) scale(1 .5)" text-anchor="middle" font-family="Sora,sans-serif" font-weight="800" font-size="28" fill="#0a5a3b">₽</text></svg>`}
 if(t=='expense')return`<svg viewBox="0 0 100 100"><defs>${G('a','#FF9AA8','#E0344B')}${G('d','#C0243C','#7A1226',1)}</defs><path d="M34 38v-8a16 16 0 0 1 32 0v8" fill="none" stroke="#FFD3D9" stroke-width="5" stroke-linecap="round"/><path d="M20 38h60l5 50a7 7 0 0 1-7 7H22a7 7 0 0 1-7-7z" fill="url(#${u}a)"/><path d="M80 38l5 50a7 7 0 0 1-7 7h-8z" fill="url(#${u}d)" opacity=".5"/><ellipse cx="38" cy="54" rx="12" ry="7" fill="#fff" opacity=".28" transform="rotate(-20 38 54)"/><circle cx="36" cy="38" r="3" fill="#7A1226"/><circle cx="64" cy="38" r="3" fill="#7A1226"/></svg>`;
 return`<svg viewBox="0 0 100 100"><defs>${G('a','#B7D4FF','#4D86F2')}${G('d','#2F63C9','#1A2F7A',1)}</defs><path d="M30 20h40l22 26-42 46L8 46z" fill="url(#${u}a)"/><path d="M8 46h84L50 92z" fill="url(#${u}d)" opacity=".75"/><path d="M30 20l8 26 12-26 12 26 8-26" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linejoin="round"/><path d="M38 46l12 46 12-46" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><path d="M34 26h12l-8 14z" fill="#fff" opacity=".45"/></svg>`}

// ---------- toast + confetti ----------
function toast(m){let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t)}t.textContent=m;requestAnimationFrame(()=>t.classList.add('on'));clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),3400)}
function confetti(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const cv=document.createElement('canvas');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:300';document.body.appendChild(cv);
 const k=devicePixelRatio||1,W=cv.width=innerWidth*k,H=cv.height=innerHeight*k,x=cv.getContext('2d'),col=['#F7E1B0','#E8C27A','#3DDC97','#6EA8FF','#FF6B7D','#BF8CFF','#fff'];
 const P=Array.from({length:170},(_,i)=>({x:W*(i%2?.2:.8),y:H*.7,vx:(i%2?1:-1)*(3+Math.random()*9)*k,vy:-(10+Math.random()*15)*k,s:(5+Math.random()*7)*k,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:col[Math.random()*col.length|0],o:Math.random()<.35}));let t=0;
 (function f(){x.clearRect(0,0,W,H);t++;P.forEach(p=>{p.vy+=.38*k;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.globalAlpha=Math.max(0,1-t/190);x.fillStyle=p.c;if(p.o){x.beginPath();x.arc(0,0,p.s/2,0,7);x.fill()}else x.fillRect(-p.s/2,-p.s/3,p.s,p.s*.6);x.restore()});if(t<200)requestAnimationFrame(f);else cv.remove()})()}

// ---------- отмена удаления ----------
// undoable(текст, действие): запоминает состояние, выполняет действие (оно должно вызвать save()) и 7 секунд даёт «Отменить».
// Если за это время данные изменились чем-то ещё, отмена блокируется, чтобы не потерять новые правки.
let undoState=null;
function undoable(msg,act){const snap=JSON.stringify(S);act();if(undoState)clearTimeout(undoState.t);undoState={snap,n:saveN,t:0};showUndo(msg)}
function showUndo(msg){let u=$('undo');if(!u){u=document.createElement('div');u.id='undo';u.setAttribute('role','status');u.innerHTML='<span></span><button type="button">Отменить</button>';document.body.appendChild(u);u.querySelector('button').onclick=doUndo}
 u.firstChild.textContent=msg;requestAnimationFrame(()=>u.classList.add('on'));undoState.t=setTimeout(hideUndo,7000)}
function hideUndo(){const u=$('undo');if(u)u.classList.remove('on');if(undoState)clearTimeout(undoState.t);undoState=null}
function doUndo(){const s=undoState;if(!s)return;hideUndo();if(saveN!==s.n)return toast('Нельзя отменить: данные уже изменились');load(JSON.parse(s.snap));save();hap(10);toast('Возвращено ✓')}

// ---------- сворачиваемые блоки («История», «Данные») ----------
document.addEventListener('click',e=>{const b=e.target.closest('[data-fold]');if(!b)return;const on=$('f-'+b.dataset.fold).classList.toggle('on');b.classList.toggle('on',on);b.setAttribute('aria-expanded',on);hap(4)});
