// Бюджеты по категориям, прогноз до конца месяца, структура расходов за период, итоги периода
// (часть приложения «Premium Finance», порядок загрузки см. в index.html и NOTES.md)

const MNF=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const PER_L={month:'Месяц',prev:'Прошлый',['3m']:'3 мес.',year:'Год',all:'Всё время',custom:'Период…'};
const c100=n=>Math.round(n*100)/100;
const sd=s=>{const d=dtp(s);return`${pad(d.getDate())}.${pad(d.getMonth()+1)}.${String(d.getFullYear()).slice(2)}`};

// ---------- период ----------
// возвращает {k, from, to, label, days}: границы дат включительно, days — сколько дней учитывать в «среднем в день»
function periodRange(p=S.period){const now=new Date(),td=ds(now),y=now.getFullYear(),m=now.getMonth();let from,to,label,k=p.k;
 if(k=='prev'){const a=new Date(y,m-1,1);from=ds(a);to=ds(new Date(y,m,0));label=MNF[a.getMonth()]+' '+a.getFullYear()}
 else if(k=='3m'){from=ds(new Date(y,m-2,1));to=td;label='Последние 3 месяца'}
 else if(k=='year'){from=y+'-01-01';to=td;label=y+' год'}
 else if(k=='all'){from=S.transactions.reduce((a,t)=>t.date<a?t.date:a,td);to=td;label='Всё время'}
 else if(k=='custom'&&p.from&&p.to){from=p.from;to=p.to;label=sd(from)+' — '+sd(to)}
 else{k='month';from=ds(new Date(y,m,1));to=td;label=MNF[m]+' '+y}
 const end=to<td?to:td,days=Math.max(1,Math.round((dtp(end)-dtp(from))/864e5)+1);
 return{k,from,to,label,days}}
const inR=(t,r)=>t.date>=r.from&&t.date<=r.to;
const sumR=(type,r)=>c100(S.transactions.filter(t=>t.type==type&&inR(t,r)).reduce((a,t)=>a+Math.round(t.amount*100),0)/100);

// ---------- бюджеты категорий ----------
const cbLim=cat=>+((S.catBudgets||{})[cat])||0;
// короткая подпись под названием категории на вкладке «Расходы»
function budTag(cat){const l=cbLim(cat);if(!l)return'';const s=sum('expense',cat,ym());
 return s>l?`<small class="bt bad">перерасход ${money(s-l)}</small>`:`<small class="bt ${s/l>.8?'warn':'ok'}">осталось ${money(l-s)}</small>`}
function catBudRender(){const el=$('catbud');if(!el)return;const m=ym(),now=new Date(),dim=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),day=now.getDate();
 const rows=S.expenseCategories.filter(c=>cbLim(c)>0).map(c=>{const lim=cbLim(c),sp=sum('expense',c,m);return{c,lim,sp,p:sp/lim}}).sort((a,b)=>b.p-a.p);
 if(!rows.length){el.innerHTML='<div class="top"><div><h2>Бюджеты категорий</h2><div class="sm mu" style="margin-top:5px;font-weight:600">Задайте лимиты, чтобы видеть остаток по каждой категории</div></div></div><button class="btn" style="width:100%;margin-top:12px" data-cbopen>Задать лимиты</button>';return}
 const tl=rows.reduce((a,r)=>a+r.lim,0),ts=rows.reduce((a,r)=>a+r.sp,0);
 el.innerHTML=`<div class="top"><div><h2>Бюджеты категорий</h2><div class="sm" style="margin-top:5px"><span class="bv">${money(ts)}</span> <span class="mu">из</span> <span class="bv">${money(tl)}</span></div></div><button class="lnk" data-cbopen>Настроить</button></div>`+
 rows.map(r=>{const over=r.sp>r.lim,cls=over?'bad':r.p>.8?'warn':'',proj=day>=5?r.sp/day*dim:0,risk=!cls&&!(S.fixedCats||[]).includes(r.c)&&proj>r.lim*1.05;
  return`<div class="cbd press" data-cat="${esc(r.c)}" data-type="expense"><div class="cbh"><span class="cbn">${tile(r.c,32)}<b>${esc(r.c)}</b></span><span class="cbl ${cls}"><span class="bv">${over?'перерасход '+money(r.sp-r.lim):'осталось '+money(r.lim-r.sp)}</span></span></div><div class="bar"><i class="${cls}" style="width:${Math.min(100,r.p*100)}%"></i></div><div class="cbs"><span class="bv">${money(r.sp)} / ${money(r.lim)}</span> · ${Math.round(r.p*100)}%${risk?' · <em>при таком темпе будет перерасход</em>':''}</div></div>`}).join('')}
function catBudLine(type,cat){const el=$('c-bud');if(!el)return;if(type!='expense'){el.innerHTML='';return}const l=cbLim(cat);
 if(!l){el.innerHTML=`<button class="btn" style="width:100%;margin-bottom:12px" data-cbopen="${esc(cat)}">Задать лимит на месяц</button>`;return}
 const s=sum('expense',cat,ym()),over=s>l,cls=over?'bad':s/l>.8?'warn':'';
 el.innerHTML=`<div class="c card" style="padding:14px 16px;margin-bottom:12px"><div class="top"><div class="sm">Лимит на месяц</div><button class="lnk" style="font-size:13px" data-cbopen="${esc(cat)}">Изменить</button></div><div class="bar"><i class="${cls}" style="width:${Math.min(100,s/l*100)}%"></i></div><div class="cbs"><span class="bv">${money(s)} / ${money(l)}</span> · <span class="cbl ${cls}"><span class="bv">${over?'перерасход '+money(s-l):'осталось '+money(l-s)}</span></span></div></div>`}
let fxTmp=new Set();
const fxRender=()=>{$('cb-fixed').innerHTML=S.expenseCategories.map(c=>`<button type="button" data-fx="${esc(c)}" class="${fxTmp.has(c)?'on':''}">${esc(c)}</button>`).join('')};
$('cb-fixed').onclick=e=>{const b=e.target.closest('[data-fx]');if(!b)return;const c=b.dataset.fx;fxTmp.has(c)?fxTmp.delete(c):fxTmp.add(c);hap(4);fxRender()};
function openCB(focus){const lim=S.catBudgets||{},m=ym();
 $('cb-list').innerHTML=S.expenseCategories.map(c=>`<div class="cbr"><span class="cbn">${tile(c,34)}<span style="min-width:0"><b>${esc(c)}</b><small>в этом месяце: ${money(sum('expense',c,m))}</small></span></span><input type="number" inputmode="decimal" min="0" step="any" data-c="${esc(c)}" placeholder="без лимита" value="${lim[c]||''}"></div>`).join('');
 fxTmp=new Set(S.fixedCats);fxRender();
 $('dCB').showModal();hap(5);
 if(focus){const i=[...$('cb-list').querySelectorAll('input')].find(x=>x.dataset.c==focus);if(i)setTimeout(()=>{i.scrollIntoView({block:'center'});i.focus()},300)}}
$('fCB').onsubmit=e=>{e.preventDefault();const o={};$('cb-list').querySelectorAll('input').forEach(i=>{const v=c100(parseFloat(i.value));if(v>0)o[i.dataset.c]=v});S.catBudgets=o;S.fixedCats=[...fxTmp].filter(c=>S.expenseCategories.includes(c));save();closeM($('dCB'));hap(15)};
// уведомления для колокольчика
function budgetNotifs(){const n=[],m=ym();
 S.expenseCategories.forEach(c=>{const l=cbLim(c);if(!l)return;const s=sum('expense',c,m);
  if(s>l)n.push({id:'cbo'+m+c,i:'🚨',t:`Лимит «${c}» превышен`,m:`Потрачено ${money(s)} из ${money(l)}. Перерасход ${money(s-l)}.`});
  else if(s/l>=.8)n.push({id:'cbw'+m+c,i:'⚠️',t:`«${c}»: почти весь лимит`,m:`Потрачено ${Math.round(s/l*100)}% лимита, осталось ${money(l-s)}.`})});
 const f=forecastData();if(!f.low&&f.n&&f.lvl=='bad')n.push({id:'fc'+m+(f.bu&&f.proj>f.bu?'b':'m'),i:'📉',t:'Прогноз: может не хватить',m:f.bu&&f.proj>f.bu?`При текущем темпе к концу месяца потратите ≈ ${money(Math.round(f.proj))} при бюджете ${money(f.bu)}.`:`При текущем темпе денег на счёте может не хватить до конца месяца.`});
 return n}

// ---------- прогноз до конца месяца ----------
// Темп = переменные траты за последние 14 дней (или за все дни месяца, если он начался недавно) в пересчёте на день.
// Регулярные платежи (S.fixedCats: ЖКХ, кредиты...) не растягиваются на месяц: уже оплаченные просто считаются,
// а ещё не оплаченные в этом месяце добавляются в размере прошлого месяца.
function forecastData(){const now=new Date(),y=now.getFullYear(),mo=now.getMonth(),dim=new Date(y,mo+1,0).getDate(),day=now.getDate(),left=dim-day,td=today(),m=ym(),pm=ds(new Date(y,mo-1,1)).slice(0,7),fx=new Set(S.fixedCats||[]);
 const ex=S.transactions.filter(t=>t.type=='expense'&&t.date.startsWith(m)&&t.date<=td),vex=ex.filter(t=>!fx.has(t.category)),spent=c100(ex.reduce((a,t)=>a+Math.round(t.amount*100),0)/100);
 const win=Math.min(14,day),from=ds(new Date(y,mo,day-win+1)),ws=vex.filter(t=>t.date>=from).reduce((a,t)=>a+t.amount,0),pace=ws/win;
 let pend=0;fx.forEach(c=>{if(S.expenseCategories.includes(c)&&sum('expense',c,m)==0)pend+=sum('expense',c,pm)});
 const proj=spent+pace*left+pend,bal=c100(sum('income')-sum('expense')-sum('saving')),after=bal-pace*left-pend,bu=+S.monthlyBudget||0,low=day<3||vex.length<3;
 const balBad=after<0,budBad=!!bu&&proj>bu,lvl=balBad||budBad?'bad':((bu&&proj>bu*.9)||after<bal*.1)?'warn':'good',why=balBad?'bal':budBad?'bud':(bu&&proj>bu*.9)?'bud':'bal';
 const pb=bu?(bu-spent-pend)/left:Infinity,pl=(bal-pend)/left,perDay=left>0?Math.max(0,Math.min(pb,pl)):0;
 return{day,dim,left,spent,win,pace,pend,proj,bal,after,bu,low,lvl,why,perDay,byBudget:pb<=pl,n:ex.length}}
function fcRender(){const el=$('fcast');if(!el)return;const f=forecastData();
 if(!f.n){el.innerHTML='<div class="top"><div><h2>Прогноз до конца месяца</h2><div class="sm mu" style="margin-top:5px;font-weight:600">Появится после первых трат в этом месяце</div></div></div>';return}
 const H={good:[f.bu?'✓ Укладываетесь в бюджет, денег хватит':'✓ Денег хватит до конца месяца','fg'],warn:[f.why=='bud'?'● Почти весь бюджет месяца':'● Хватит, но впритык','fw'],bad:[f.after<0?'⚠ Денег может не хватить':'⚠ Бюджет месяца будет превышен','fb']}[f.lvl],cls=f.lvl=='bad'?'bad':f.lvl=='warn'?'warn':'';
 el.innerHTML=`<div class="top"><div><h2>Прогноз до конца месяца</h2><div class="fch ${H[1]}">${f.low?'Предварительно: ':''}${H[0]}</div></div></div>
 <div class="chips" style="grid-template-columns:repeat(3,1fr);margin:12px 0 10px"><div><h2>Темп в день</h2><b class="bv">≈ ${money(Math.round(f.pace))}</b><small>за ${f.win} ${plural(f.win,'день','дня','дней')}</small></div><div><h2>К концу месяца</h2><b class="bv">≈ ${money(Math.round(f.proj))}</b><small>${f.bu?'бюджет '+money(f.bu):'расходы'}</small></div><div><h2>Можно в день</h2><b class="bv">${f.left>0?money(Math.floor(f.perDay)):'—'}</b><small>${f.left<=0?'месяц закончился':f.bu&&f.byBudget?'в рамках бюджета':'чтобы хватило денег'}</small></div></div>
 ${f.bu?`<div class="bar" style="margin-top:2px"><i class="${cls}" style="width:${Math.min(100,f.proj/f.bu*100)}%"></i></div>`:''}
 <div class="fcl ${f.after<0?'fb':''}" style="margin-top:10px">На счёте к концу месяца ≈ <b class="bv">${f.after<0?'не хватит '+money(Math.round(-f.after)):money(Math.round(f.after))}</b></div>
 <div class="fcn">${f.low?'Данных пока мало, прогноз станет точнее через несколько дней. ':''}${f.pend>0?`Ожидаются регулярные платежи ≈ ${money(Math.round(f.pend))} (как в прошлом месяце). `:''}Расчёт по темпу трат, без учёта будущих доходов.</div>`}

// ---------- структура расходов и итоги за период ----------
function setPeriod(k){S.period={k,from:'',to:''};persist();statsRender();hap(5)}
function openPer(){const r=periodRange(),p=S.period;$('per-f').value=p.k=='custom'?p.from:r.from;$('per-t').value=p.k=='custom'?p.to:r.to;$('dPer').showModal();hap(5)}
$('fPer').onsubmit=e=>{e.preventDefault();let a=$('per-f').value,b=$('per-t').value;if(!a||!b)return;if(a>b)[a,b]=[b,a];S.period={k:'custom',from:a,to:b};persist();statsRender();closeM($('dPer'));hap(10)};
function structRender(){const el=$('struct');if(!el)return;const r=periodRange(),tx=S.transactions.filter(t=>t.type=='expense'&&inR(t,r)),tot=c100(tx.reduce((a,t)=>a+Math.round(t.amount*100),0)/100);
 const chips=Object.entries(PER_L).map(([k,l])=>`<button data-per="${k}" class="${r.k==k?'on':''}">${k=='custom'&&r.k=='custom'?esc(r.label):l}</button>`).join('');
 let body;
 if(!tot)body='<div class="emp" style="padding:22px 10px">Нет расходов за этот период</div>';
 else{const g={};tx.forEach(t=>g[t.category]=(g[t.category]||0)+t.amount);const arr=Object.entries(g).sort((a,b)=>b[1]-a[1]),C=2*Math.PI*70;let acc=0;
  const segs=arr.map(([n,v],i)=>{const len=v/tot*C,s=`<circle class="sg" cx="100" cy="100" r="70" stroke="${COL[i%COL.length]}" style="stroke-width:20;stroke-linecap:butt" stroke-dasharray="${Math.max(len-2,.5)} ${C}" stroke-dashoffset="${-acc}"/>`;acc+=len;return s}).join('');
  body=`<div class="dn" style="width:190px;height:190px"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="70" stroke="rgba(255,255,255,.05)" style="stroke-width:20"/>${segs}</svg><div class="dc"><b class="bv" style="font-size:19px">${money(tot)}</b><span>всего</span></div></div>
  <div style="margin-top:14px">${arr.map(([n,v],i)=>`<div class="lg" data-cat="${esc(n)}" data-type="expense"><i style="background:${COL[i%COL.length]}"></i><span>${esc(n)}</span><em>${Math.round(v/tot*100)}%</em><b class="bv">${money(v)}</b></div>`).join('')}</div>`}
 el.innerHTML=`<div class="top"><div><h2>Структура расходов</h2><div class="sm mu" style="margin-top:4px;font-weight:600">${esc(r.label)}</div></div></div><div class="hint" style="margin:12px 0 4px">${chips}</div>${body}`}
function summRender(){const el=$('summ');if(!el)return;const r=periodRange(),all=S.transactions.filter(t=>inR(t,r)),ex=all.filter(t=>t.type=='expense'),spent=sumR('expense',r),inc=sumR('income',r),sav=sumR('saving',r);
 const head=`<div class="top"><div><h2>Итоги периода</h2><div class="sm mu" style="margin-top:4px;font-weight:600">${esc(r.label)}</div></div></div>`;
 if(!all.length){el.innerHTML=head+'<div class="emp" style="padding:22px 10px">Нет операций за этот период</div>';return}
 const big=ex.reduce((a,t)=>!a||t.amount>a.amount?t:a,null),rate=inc>0?sav/inc*100:null,n=ex.length,bd=big?dtp(big.date):null;
 const rc=rate==null?'':rate>=20?'ok':rate<10?'warn':'';
 el.innerHTML=head+`<div class="chips" style="grid-template-columns:1fr 1fr;margin-bottom:0">
  <div><h2>Средний расход в день</h2><b class="bv">${money(Math.round(spent/r.days))}</b><small>за ${r.days} ${plural(r.days,'день','дня','дней')}</small></div>
  <div ${big?`data-tx="${big.id}" class="press"`:''}><h2>Самая большая трата</h2><b class="bv">${big?money(big.amount):'—'}</b><small>${big?esc(big.category)+' · '+pad(bd.getDate())+'.'+pad(bd.getMonth()+1):'нет расходов'}</small></div>
  <div><h2>Норма сбережений</h2><b class="${rc?'sr-'+rc:''}">${rate==null?'—':Math.round(rate)+'%'}</b><small>${rate==null?'нет доходов за период':'<span class="bv">отложено '+money(sav)+' из '+money(inc)+'</span>'}</small></div>
  <div><h2>Расходных операций</h2><b>${n}</b><small>${n?'<span class="bv">средний чек '+money(Math.round(spent/n))+'</span>':'—'}</small></div></div>`}
function statsRender(){catBudRender();fcRender();structRender();summRender()}
// выбираем «периоды» и открываем окна лимитов одним обработчиком
document.addEventListener('click',e=>{let x;
 if(x=e.target.closest('[data-per]')){x.dataset.per=='custom'?openPer():setPeriod(x.dataset.per);return}
 if(x=e.target.closest('[data-cbopen]'))openCB(x.dataset.cbopen)});
// перерисовываем вместе с главным render()
const _renderBase0=render;render=function(){_renderBase0();statsRender()};
