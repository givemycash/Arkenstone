// 3D-календарь: сетка, панель дня, полноэкранный режим, листание и свайпы
// (часть приложения «Premium Finance», порядок загрузки см. в index.html и NOTES.md)

// ---------- 3D calendar ----------
const MNN=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'],CV={income:'var(--green)',expense:'var(--red)',saving:'var(--blue)'};
const cal={y:new Date().getFullYear(),m:new Date().getMonth(),sel:null,f:'all'};
const cmp=n=>n>=1e6?(n/1e6).toFixed(1).replace('.0','')+'М':n>=1e4?Math.round(n/1e3)+'к':n>=1e3?(n/1e3).toFixed(1).replace('.0','')+'к':Math.round(n)+'';
const calIsOpen=()=>$('calFull').style.display=='block';
function calGrid(big){const map={};S.transactions.forEach(t=>{(map[t.date]=map[t.date]||{income:0,expense:0,saving:0})[t.type]+=t.amount});
 const{y,m,f}=cal,first=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate(),td=today();
 let h=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(w=>`<div class="cw">${w}</div>`).join('')+'<div class="cd x"></div>'.repeat(first);
 for(let d=1;d<=n;d++){const s=`${y}-${pad(m+1)}-${pad(d)}`,v=map[s],tp=v?Object.keys(CV).filter(t=>v[t]>0&&(f=='all'||f==t)):[];
  h+=`<div class="cd${s==td?' td':''}${s==cal.sel?' sel':''}" data-day="${s}">${d}<div class="ds">${tp.map(t=>`<i style="background:${CV[t]}"></i>`).join('')}</div>${big&&f!='all'&&tp.length?`<small style="color:${s==td?'#1a1305':CV[f]}">${cmp(v[f])}</small>`:''}</div>`}
 return h}
function calRender(){$('calc').innerHTML=`<div class="rings"><i></i><i></i></div><div class="ch"><button data-cal="-1" aria-label="Назад">‹</button><div><b>${MNN[cal.m]}</b> <span>${cal.y}</span></div><button data-cal="1" aria-label="Вперёд">›</button></div><div class="cg">${calGrid(false)}</div><div class="chint">Нажмите, чтобы раскрыть ⤢</div>`;if(calIsOpen())calFull()}
function dayPanel(){const s=cal.sel;if(!s)return'<div class="emp">Выберите день, чтобы увидеть категории</div>';
 const F=cal.f,tx=S.transactions.filter(t=>t.date==s&&(F=='all'||t.type==F));
 let h=`<div class="dph"><div><h2>${dlabel(s)}</h2><div class="sm mu">${s.split('-').reverse().join('.')}</div></div><button class="lnk" data-addday="${s}">+ Добавить</button></div>`;
 if(!tx.length)return h+'<div class="emp"><div class="e">📭</div>В этот день операций нет</div>';
 ['income','expense','saving'].forEach(type=>{const L=tx.filter(t=>t.type==type);if(!L.length)return;const g={},T=TY[type];L.forEach(t=>(g[t.category]=g[t.category]||[]).push(t));
  h+=`<div class="dt ${T.cl}"><h2>${T.l}</h2><b>${T.s}${money(L.reduce((a,t)=>a+t.amount,0))}</b></div>`;
  Object.entries(g).forEach(([c,a])=>{h+=`<div class="dg"><div class="tx" data-dk>${tile(c)}<div class="n">${esc(c)}<small>${a.length} ${plural(a.length,'операция','операции','операций')}</small></div><div class="a ${T.cl}">${T.s}${money(a.reduce((x,t)=>x+t.amount,0))}</div></div><div class="sub">${a.map(t=>`<div class="sr" data-tx="${t.id}"><span>${money(t.amount)}</span><em>изменить ›</em></div>`).join('')}</div></div>`})});
 return h}
function calFull(){const p=`${cal.y}-${pad(cal.m+1)}`,st=$('cfi').scrollTop;
 const chips=['income','expense','saving'].map(t=>`<div class="${TY[t].cl}"><h2>${TY[t].l}</h2><b>${TY[t].s}${money(sum(t,null,p))}</b></div>`).join('');
 $('cfi').innerHTML=`<div class="hdl"></div><div class="ch big"><button data-cal="-1">‹</button><div><b>${MNN[cal.m]}</b> <span>${cal.y}</span></div><button data-cal="1">›</button><button data-calclose aria-label="Закрыть">✕</button></div>
 <div class="seg">${[['all','Все'],['income','Доходы'],['expense','Расходы'],['saving','Копилка']].map(([k,l])=>`<button data-cf="${k}" class="${cal.f==k?'on':''}">${l}</button>`).join('')}</div>
 <div class="chips">${chips}</div><div class="cg full">${calGrid(true)}</div><div id="dayp">${dayPanel()}</div>`;$('cfi').scrollTop=st}
function calStep(d){cal.m+=d;if(cal.m<0){cal.m=11;cal.y--}if(cal.m>11){cal.m=0;cal.y++}if(cal.sel&&!cal.sel.startsWith(`${cal.y}-${pad(cal.m+1)}`))cal.sel=null;hap(6);calRender()}
function calOpen(day){const f=$('calFull'),r=$('calc').getBoundingClientRect();
 if(day)cal.sel=day;else if(!cal.sel&&today().startsWith(`${cal.y}-${pad(cal.m+1)}`))cal.sel=today();
 f.style.display='block';calFull();f.classList.remove('open');
 Object.assign(f.style,{transition:'none',top:r.top+'px',left:r.left+'px',width:r.width+'px',height:r.height+'px',borderRadius:'24px',transform:''});
 f.getBoundingClientRect();f.style.transition='';document.body.style.overflow='hidden';hap(10);
 requestAnimationFrame(()=>{f.classList.add('open');Object.assign(f.style,{top:'0px',left:'0px',width:innerWidth+'px',height:innerHeight+'px',borderRadius:'0px'})})}
function calClose(){const f=$('calFull'),r=$('calc').getBoundingClientRect();f.classList.remove('open');
 Object.assign(f.style,{top:r.top+'px',left:r.left+'px',width:r.width+'px',height:r.height+'px',borderRadius:'24px',transform:''});hap(6);
 setTimeout(()=>{f.style.display='none';document.body.style.overflow=''},560)}
(()=>{const f=$('calFull');let y0=0,dy=0,t0=0,on=false;
 f.addEventListener('touchstart',e=>{if(!e.target.closest('.hdl'))return;y0=e.touches[0].clientY;dy=0;t0=Date.now();on=true;f.style.transition='none'},{passive:true});
 f.addEventListener('touchmove',e=>{if(!on)return;dy=Math.max(0,e.touches[0].clientY-y0);f.style.transform=`translateY(${dy}px) scale(${1-dy/2600})`;f.style.borderRadius=Math.min(dy/4,28)+'px';e.preventDefault()},{passive:false});
 f.addEventListener('touchend',()=>{if(!on)return;on=false;f.style.transition='';if(dy>110||(dy/(Date.now()-t0)>.5&&dy>30))calClose();else{f.style.transform='';f.style.borderRadius='0px'}})})();
addEventListener('keydown',e=>{if(e.key=='Escape'&&calIsOpen()&&!document.querySelector('dialog[open]'))calClose()});
addEventListener('resize',()=>{if(calIsOpen()&&$('calFull').classList.contains('open')){$('calFull').style.width=innerWidth+'px';$('calFull').style.height=innerHeight+'px'}});

// ---------- calendar: page flip + swipe ----------
function calNav(d){if(cal.busy)return;const g=()=>(calIsOpen()?$('cfi'):$('calc')).querySelector('.cg'),o=g(),pv=a=>`perspective(800px) rotateX(${a}deg)`;
 if(!o||matchMedia('(prefers-reduced-motion:reduce)').matches)return calStep(d);
 cal.busy=1;setTimeout(()=>cal.busy=0,700);o.style.transformOrigin='top center';
 o.animate([{transform:pv(0),opacity:1},{transform:pv(d>0?-75:75),opacity:0}],{duration:170,easing:'ease-in',fill:'forwards'}).onfinish=()=>{calStep(d);const n=g();if(!n)return;n.style.transformOrigin='top center';
  n.animate([{transform:pv(d>0?75:-75),opacity:0},{transform:pv(0),opacity:1}],{duration:320,easing:'cubic-bezier(.16,1,.3,1)'}).onfinish=()=>cal.busy=0}}
[$('calc'),$('cfi')].forEach(el=>{let x0=0,y0=0;el.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
 el.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6)calNav(dx<0?1:-1)})});
