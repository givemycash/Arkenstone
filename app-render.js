// Отрисовка: главный render(), структура расходов, история, списки категорий, вкладки, шапки вкладок
// (часть приложения «Premium Finance», порядок загрузки см. в index.html и NOTES.md)

const EM=[['зарплат','💼'],['аванс','💵'],['кешбэк','💳'],['%','📈'],['преми','🏆'],['продукт','🛒'],['жкх','🏠'],['кредит','🏦'],['связь','📱'],['вредн','🚬'],['развлеч','🎁'],['инвест','📈'],['быт','🧺'],['транспорт','🚗'],['здоров','💊'],['одежд','👕'],['подуш','🛟'],['накоп','🏧']];
function tile(cat,size){let h=0;for(const ch of cat)h=(h*31+ch.charCodeAt(0))%360;const l=cat.toLowerCase();
 const e=S.categoryIcons[cat]||(EM.find(x=>l.includes(x[0]))||[0,'🗂'])[1];
 return`<div class="ti" style="--h:${h};${size?`width:${size}px;height:${size}px;font-size:${size/2}px`:''}">${esc(e)}</div>`}

function render(){
 const inc=sum('income'),exp=sum('expense'),sav=sum('saving'),bal=Math.round((inc-exp-sav)*100)/100,m=ym();
 $('gr').textContent=(h=>h<6?'Доброй ночи':h<12?'Доброе утро':h<18?'Добрый день':'Добрый вечер')(new Date().getHours());
 $('nm').textContent=S.userName||'Друг';
 const av=$('av');av.style.backgroundImage=S.userAvatar?`url(${S.userAvatar})`:'';av.textContent=S.userAvatar?'':(S.userName||'Д')[0].toUpperCase();
 const b=$('bal'),str=money(bal);b.classList.toggle('neg',bal<0);b.style.fontSize=str.length>13?'28px':str.length>10?'34px':'40px';
 roll(b,str);
 const ch=$('chip');
 if(!inc&&!exp){ch.className='chip neu';ch.textContent='✦ Добавьте первую операцию'}
 else if(!inc){ch.className='chip bad';ch.textContent='⚠ Нет доходов'}
 else{const p=Math.round(exp/inc*100);ch.className='chip '+(p>100?'bad':p>70?'warn':'good');ch.textContent=p>100?`⚠ Перерасход ${p-100}%`:`${p>70?'':'✓ '}Потрачено ${p}% доходов`}
 roll($('today'),money(sum('expense',null,today())));roll($('s-inc'),money(inc));roll($('s-exp'),money(exp));
 // budget
 const ms=sum('expense',null,m),bu=+S.monthlyBudget||0,bb=$('b-bar'),bl=$('b-left');
 $('b-txt').textContent=bu?`${money(ms)} из ${money(bu)}`:money(ms);
 if(!bu){bl.textContent='Установить';bl.className='sm mu';bb.style.width='0';bb.className=''}
 else{const p=ms/bu*100,c=ms>bu?'bad':p>80?'warn':'';bb.style.width=Math.min(p,100)+'%';bb.className=c;bl.className='sm '+(c=='bad'?'r':c?'':'g');bl.style.color=c=='warn'?'var(--amber)':'';bl.textContent=ms>bu?`Перерасход ${money(ms-bu)}`:`Осталось ${money(bu-ms)}`}
 // week
 const days=[],now=new Date();for(let i=6;i>=0;i--){const d=new Date(now);d.setDate(now.getDate()-i);days.push(d)}
 const vals=days.map(d=>sum('expense',null,ds(d))),mx=Math.max(...vals,1),WD=['вс','пн','вт','ср','чт','пт','сб'];
 $('wk-sum').textContent=money(vals.reduce((a,b)=>a+b,0));
 $('wk').innerHTML=days.map((d,i)=>`<div class="${i==6?'t':''}"><i style="height:${Math.max(vals[i]/mx*100,5)}%"></i>${WD[d.getDay()]}</div>`).join('');
 // ring
 const pc=inc?Math.min(100,Math.round(exp/inc*100)):exp?100:0,ring=$('ring');
 $('pct').textContent=pc+'%';ring.style.strokeDashoffset=515.2*(1-pc/100);ring.style.stroke=pc>100||pc>=90?'var(--red)':pc>70?'var(--amber)':'url(#gg)';
 breakdown();hist();lists();
 if($('dCat').open)catDetail();notifBadge();calRender();renderGoals();applyUI();cardsW();if(cardsOpen())cardsFull();chart();
}
const COL=['#E8C27A','#6EA8FF','#3DDC97','#FF6B7D','#BF8CFF','#FF9F43','#4FD1E8','#F472B6','#A3E635','#94A3B8'];
function breakdown(){const svg=$('bsv');svg.querySelectorAll('.sg').forEach(e=>e.remove());const tot=sum('expense');$('btot').textContent=money(tot);
 if(!tot){$('leg').innerHTML='<div class="emp" style="padding:12px">Добавьте расходы, чтобы увидеть детализацию</div>';return}
 const g={};S.transactions.filter(t=>t.type=='expense').forEach(t=>g[t.category]=(g[t.category]||0)+t.amount);
 const arr=Object.entries(g).sort((a,b)=>b[1]-a[1]),C=2*Math.PI*70;let acc=0;
 arr.forEach(([n,v],i)=>{const len=v/tot*C,c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('class','sg');c.setAttribute('cx',100);c.setAttribute('cy',100);c.setAttribute('r',70);c.setAttribute('stroke',COL[i%COL.length]);c.style.strokeWidth=20;c.style.strokeLinecap='butt';c.setAttribute('stroke-dasharray',`${Math.max(len-2,.5)} ${C}`);c.setAttribute('stroke-dashoffset',-acc);svg.appendChild(c);acc+=len});
 $('leg').innerHTML=arr.map(([n,v],i)=>`<div class="lg"><i style="background:${COL[i%COL.length]}"></i><span>${esc(n)}</span><em>${Math.round(v/tot*100)}%</em><b>${money(v)}</b></div>`).join('')}
function txRow(t,sub){const T=TY[t.type];return`<div class="tx" data-tx="${t.id}">${tile(t.category)}<div class="n">${esc(t.category)}${sub?`<small>${sub}</small>`:''}</div><div class="a ${T.cl}">${T.s}${money(t.amount)}</div></div>`}
function grouped(txs,sub){const g={};txs.forEach(t=>(g[t.date]=g[t.date]||[]).push(t));return Object.keys(g).sort().reverse().map(d=>`<div class="dh">${dlabel(d)}</div>`+g[d].map(t=>txRow(t,sub)).join('')).join('')}
const byNew=(a,b)=>a.date!=b.date?b.date.localeCompare(a.date):b.id-a.id;
function hist(){const f=S.historyFilter||'all';document.querySelectorAll('#seg button').forEach(b=>b.classList.toggle('on',b.dataset.f==f));
 let tx=S.transactions.filter(t=>f=='all'||t.type==f).sort(byNew);$('hist-more').textContent=histAll?'Свернуть':'Все';$('hist-more').style.display=tx.length>5?'':'none';if(!histAll)tx=tx.slice(0,5);
 $('hist').innerHTML=tx.length?grouped(tx):'<div class="emp"><div class="e">📊</div>Пока нет операций.<br>Нажмите «+», чтобы начать вести учёт.</div>'}
function lists(){['income','expense','saving'].forEach(type=>{const T=TY[type],tot=sum(type);
 tabHero(type);
 $('list-'+type).innerHTML=S[CK[type]].map(cat=>{const s=sum(type,cat);return`<div class="c lr press ${T.cl}" data-cat="${esc(cat)}" data-type="${type}">${tile(cat,46)}<div class="m"><b style="color:var(--tx)">${esc(cat)}</b><div><i style="width:${tot?s/tot*100:0}%"></i></div></div><div class="a">${T.s}${money(s)}</div></div>`}).join('')||'<div class="emp">Нет категорий</div>'})}

// views for income/expense/saving
['income','expense','saving'].forEach(t=>{const s=document.createElement('section');s.className='view';s.id='v-'+t;
 s.innerHTML=`<div class="th ${t}" id="th-${t}"></div>${t=='saving'?'<div class="sec"><h2>Цели</h2><button class="lnk" data-goal>Новая цель</button></div><div id="goals"></div>':''}<div class="sec" style="margin-top:14px"><h2>Категории</h2><button class="lnk" data-new="${t}">Добавить</button></div><div id="list-${t}"></div>`;$('views').appendChild(s)});
function setTab(t){tab=t;document.querySelectorAll('.bg i').forEach(i=>i.classList.toggle('on',i.classList.contains('t-'+t)));document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id=='v-'+t));document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab==t));scrollTo({top:0});hap(5)}

// category detail
function catDetail(){const{type,cat}=cur;if(!type)return;const T=TY[type],txs=S.transactions.filter(t=>t.type==type&&t.category==cat).sort(byNew);
 $('c-ic').innerHTML=tile(cat,54);$('c-nm').textContent=cat;$('c-ty').textContent=T.l;$('c-tot').textContent=money(sum(type,cat));$('c-tot').className=T.cl;
 $('c-cnt').textContent=`${txs.length} ${plural(txs.length,'операция','операции','операций')}`;
 $('c-list').innerHTML=txs.length?grouped(txs):'<div class="emp"><div class="e">📭</div>Здесь пока пусто</div>'}
function openCat(type,cat){cur={type,cat};catDetail();$('dCat').showModal();hap(5)}

// ---------- tab headers ----------
const MNS=['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'],ICON={income:'💰',expense:'🛍️',saving:'💎'};
function tabHero(type){setTimeout(()=>roll($('thv-'+type),money(sum(type))),0);const T=TY[type],all=S.transactions.filter(t=>t.type==type),m=ym(),now=new Date(),mons=[];
 for(let i=5;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);mons.push({l:MNS[d.getMonth()],v:sum(type,null,`${d.getFullYear()}-${pad(d.getMonth()+1)}`)})}
 const mx=Math.max(...mons.map(x=>x.v),1),pv=mons[4].v,cv=mons[5].v,dl=pv?Math.round((cv-pv)/pv*100):null,g={};
 all.filter(t=>t.date.startsWith(m)).forEach(t=>g[t.category]=(g[t.category]||0)+t.amount);const top=Object.entries(g).sort((a,b)=>b[1]-a[1])[0];
 $('th-'+type).innerHTML=`<div class="thi">${ico3d(type)}</div><div class="thl">Всего · ${T.l.toLowerCase()}</div><div class="thv" id="thv-${type}"></div>
 <div class="thc"><span>В этом месяце ${T.s}${money(cv)}</span>${dl!==null?`<span>${dl>=0?'▲':'▼'} ${Math.abs(dl)}% к прошлому</span>`:''}</div>
 <div class="thb">${mons.map((x,i)=>`<div class="${i==5?'t':''}"><i style="height:${Math.max(x.v/mx*100,6)}%"></i><em>${x.l}</em></div>`).join('')}</div>
 <div class="tht">${top?`Топ месяца: ${esc(top[0])} · ${money(top[1])}`:`${all.length} ${plural(all.length,'операция','операции','операций')} за всё время`}</div>`}
