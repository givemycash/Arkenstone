// Формы: операция (tx), новая категория, профиль, уведомления, подсказки в форме операции
// (часть приложения «Premium Finance», порядок загрузки см. в index.html и NOTES.md)

// tx dialog
function fillCats(sel){const t=$('tx-type').value;let l=[...S[CK[t]]];if(sel&&!l.includes(sel))l.push(sel);
 $('tx-cat').innerHTML=l.length?l.map(c=>`<option ${c==sel?'selected':''} value="${esc(c)}">${esc(c)}</option>`).join(''):'<option value="" disabled selected>Сначала создайте категорию</option>'}
function openTx(o={}){const tx=o.id?S.transactions.find(t=>t.id==o.id):null;$('fTx').reset();
 $('tx-id').value=tx?tx.id:'';$('tx-h').textContent=tx?'Редактировать':'Новая операция';$('tx-del').style.display=tx?'block':'none';
 $('tx-type').value=tx?tx.type:(o.type||'expense');fillCats(tx?tx.category:o.cat);
 $('tx-amt').value=tx?tx.amount:'';$('tx-date').value=tx?tx.date:(o.date||today());fillCards(tx?tx.card:null);fillCb(tx&&tx.card?cbOf(tx):'');hints();$('dTx').showModal();hap(5);if(!tx)setTimeout(()=>$('tx-amt').focus(),350)}
$('tx-type').onchange=()=>{fillCats();hints()};$('tx-cat').onchange=hints;$('tx-amt').oninput=hints;$('tx-cb').onchange=hints;$('tx-card').onchange=hints;
$('fTx').onsubmit=e=>{e.preventDefault();const id=$('tx-id').value,type=$('tx-type').value,category=$('tx-cat').value,amount=Math.round(parseFloat($('tx-amt').value)*100)/100,date=$('tx-date').value;
 if(!category)return alert('Выберите категорию');if(!(amount>0)||!isFinite(amount))return alert('Введите сумму больше нуля');
 const card=type=='expense'?($('tx-card').value||undefined):undefined,cbcat=card?$('tx-cb').value:undefined;if(id){const t=S.transactions.find(x=>x.id==id);if(t)Object.assign(t,{type,category,amount,date,card,cbcat})}else S.transactions.push({id:Date.now(),type,category,amount,date,card,cbcat});
 save();closeM($('dTx'));hap(18)};
$('tx-del').onclick=()=>{const id=$('tx-id').value;closeM($('dTx'));undoable('Операция удалена',()=>{S.transactions=S.transactions.filter(t=>t.id!=id);save()});hap(20)};
$('c-add').onclick=()=>openTx({type:cur.type,cat:cur.cat});
$('c-del').onclick=()=>{const{type,cat}=cur;if(!confirm(`Удалить категорию «${cat}» и все операции по ней?`))return;
 undoable('Категория удалена',()=>{S[CK[type]]=S[CK[type]].filter(c=>c!=cat);if(type=='saving')S.goals=S.goals.filter(g=>g.name!=cat);if(type=='expense'){delete S.catBudgets[cat];S.fixedCats=S.fixedCats.filter(x=>x!=cat)}S.transactions=S.transactions.filter(t=>!(t.type==type&&t.category==cat));
 if(!Object.values(CK).some(k=>S[k].includes(cat)))delete S.categoryIcons[cat];cur={type:null,cat:null};save()});closeM($('dCat'));hap(20)};

// new category
const ICONS='🛒🍔🏠🚗💊👕🎮📱💡☕🍕🏖️✈️💼💰💳🎁🎬💎🔧📚🎵🏋️🐕🎓🧴🚌🐾🏦🌿'.match(/\p{Extended_Pictographic}\uFE0F?/gu);
$('ip').innerHTML=ICONS.map(i=>`<button type="button" data-i="${i}">${i}</button>`).join('');
$('ip').onclick=e=>{const b=e.target.closest('button');if(!b)return;const was=b.classList.contains('on');$('ip').querySelectorAll('button').forEach(x=>x.classList.remove('on'));$('n-ic').value='';if(!was){b.classList.add('on');$('n-ic').value=b.dataset.i}hap(5)};
function openNew(type){$('fNew').reset();$('n-type').value=type;$('n-ic').value='';$('ip').querySelectorAll('button').forEach(x=>x.classList.remove('on'));$('n-h').textContent='Новая категория · '+TY[type].l.toLowerCase();$('dNew').showModal()}
$('fNew').onsubmit=e=>{e.preventDefault();const type=$('n-type').value,name=$('n-name').value.trim(),ic=$('n-ic').value;if(!name)return;
 if(S[CK[type]].some(c=>c.toLowerCase()==name.toLowerCase()))return alert('Такая категория уже существует!');
 S[CK[type]].push(name);if(ic)S.categoryIcons[name]=ic;save();closeM($('dNew'));hap(15)};

// budget, profile
$('open-budget').onclick=()=>{$('bud').value=S.monthlyBudget||'';$('dBud').showModal();hap(5)};
$('fBud').onsubmit=e=>{e.preventDefault();S.monthlyBudget=Math.max(0,parseFloat($('bud').value)||0);save();closeM($('dBud'))};
let tmpAv;
function proPrev(){const a=tmpAv===undefined?S.userAvatar:tmpAv,p=$('pav');p.style.backgroundImage=a?`url(${a})`:'';p.textContent=a?'':(($('pname').value||S.userName||'Д')[0]).toUpperCase();$('prm').style.display=a?'block':'none'}
$('open-profile').onclick=()=>{tmpAv=undefined;$('pname').value=S.userName==='Друг'?'':S.userName;proPrev();$('dPro').showModal();hap(5)};
$('pname').oninput=proPrev;$('pup').onclick=()=>$('file').click();$('prm').onclick=()=>{tmpAv=null;proPrev()};
$('file').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=ev=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=256;const m=Math.min(im.width,im.height);c.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,256,256);tmpAv=c.toDataURL('image/jpeg',.8);proPrev()};im.src=ev.target.result};r.readAsDataURL(f);e.target.value=''};
$('fPro').onsubmit=e=>{e.preventDefault();S.userName=$('pname').value.trim()||'Друг';if(tmpAv!==undefined)S.userAvatar=tmpAv;save();closeM($('dPro'))};

// notifications
function notifs(){const n=[],m=ym(),t=today();if(!S.transactions.length)return[{id:'w',i:'👋',t:'Добро пожаловать!',m:'Добавьте первую операцию, чтобы увидеть полную картину финансов.'}];
 n.push(...budgetNotifs());
 if(backupDue())n.push({id:'bkp'+Math.floor(Date.now()/6048e5),i:'💾',t:'Сделайте резервную копию',m:backupText()});
 const ms=sum('expense',null,m),bu=+S.monthlyBudget||0,mi=sum('income',null,m),sv=sum('saving',null,m);
 if(bu){if(ms>bu)n.push({id:'bo'+m,i:'🚨',t:'Бюджет превышен',m:`Потрачено ${money(ms)} из ${money(bu)}. Перерасход ${money(ms-bu)}.`});else if(ms/bu>=.8)n.push({id:'bw'+m,i:'⚠️',t:'Приближение к лимиту',m:`Потрачено ${Math.round(ms/bu*100)}% бюджета. Осталось ${money(bu-ms)}.`});else if(ms)n.push({id:'bk'+m,i:'✅',t:'В рамках бюджета',m:`Потрачено ${money(ms)} из ${money(bu)}.`})}
 if(!S.transactions.some(x=>x.date==t))n.push({id:'r'+t,i:'📝',t:'Не забудьте записать траты',m:'Сегодня ещё нет ни одной операции.'});
 if(mi||ms||sv)n.push({id:'rp'+m,i:'📊',t:'Отчёт за месяц',m:`Доходы: ${money(mi)} · Расходы: ${money(ms)} · Отложено: ${money(sv)}`});
 if(sv&&mi)n.push({id:'sv'+m,i:'🎯',t:'Отличные накопления!',m:`Отложено ${money(sv)} — это ${Math.round(sv/mi*100)}% дохода за месяц.`});
 if(ms){const g={};S.transactions.filter(x=>x.type=='expense'&&x.date.startsWith(m)).forEach(x=>g[x.category]=(g[x.category]||0)+x.amount);const[c,v]=Object.entries(g).sort((a,b)=>b[1]-a[1])[0];n.push({id:'tp'+m+c,i:'💡',t:'Главная статья расходов',m:`«${c}» — ${money(v)} (${Math.round(v/ms*100)}% расходов месяца).`})}
 return n}
function notifBadge(){const u=notifs().filter(n=>!S.readNotifications.includes(n.id)).length,b=$('bd');b.style.display=u?'grid':'none';b.textContent=u>9?'9+':u}
$('open-notif').onclick=()=>{const l=notifs();$('nlist').innerHTML=l.map(n=>`<div class="nt ${S.readNotifications.includes(n.id)?'':'u'}"><div class="ni">${n.i}</div><div><b>${esc(n.t)}</b><span>${esc(n.m)}</span></div></div>`).join('');
 l.forEach(n=>{if(!S.readNotifications.includes(n.id))S.readNotifications.push(n.id)});S.readNotifications=S.readNotifications.slice(-200);try{put()}catch(e){}notifBadge();$('dNot').showModal();hap(8)};

// ---------- hints in transaction form ----------
function hints(){const type=$('tx-type').value,cat=$('tx-cat').value,all=S.transactions.filter(t=>t.type==type),cnt={};
 all.forEach(t=>cnt[t.category]=(cnt[t.category]||0)+1);
 const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).map(x=>x[0]).filter(c=>S[CK[type]].includes(c)).slice(0,6);
 $('h-c').innerHTML=top.length>1?top.map(c=>`<button type="button" data-hc="${esc(c)}" class="${c==cat?'on':''}">${esc(c)}</button>`).join(''):'';
 const mine=all.filter(t=>t.category==cat).sort(byNew),rec=[...new Set(mine.map(t=>t.amount))].slice(0,3),avg=mine.length?Math.round(mine.reduce((a,t)=>a+t.amount,0)/mine.length):0,cur=parseFloat($('tx-amt').value)||0;
 $('h-a').innerHTML=[...rec,...[100,500,1000,5000].filter(a=>!rec.includes(a))].slice(0,6).map(a=>`<button type="button" data-ha="${a}" class="${a==cur?'on':''}">${money(a)}</button>`).join('');
 $('tx-amt').placeholder=rec[0]||'0';
 const ed=S.transactions.find(t=>t.id==$('tx-id').value),info=[];
 if(mine.length)info.push(`Обычно в «${esc(cat)}» ≈ <b>${money(avg)}</b> · ${mine.length} ${plural(mine.length,'раз','раза','раз')}`);
 if(type=='expense'&&S.monthlyBudget&&cur>0){let used=sum('expense',null,ym());if(ed&&ed.type=='expense'&&ed.date.startsWith(ym()))used-=ed.amount;const left=S.monthlyBudget-used-cur;info.push(left>=0?`В бюджете месяца останется <b>${money(left)}</b>`:`<span class="w">⚠ Превысите бюджет на ${money(-left)}</span>`)}
 const g=type=='saving'&&S.goals.find(x=>x.name==cat);
 if(g&&cur>0){const sv=sum('saving',cat)+cur-((ed&&ed.category==cat&&ed.type=='saving')?ed.amount:0),r=g.target-sv;info.push(r>0?`До цели «${esc(g.name)}» останется <b>${money(r)}</b>`:'🎉 Этот взнос закроет цель!')}
 $('f-card').style.display=(type=='expense'&&S.cards.length)?'':'none';$('h-k').innerHTML='';
 const cb=$('tx-cb').value;if(type=='expense'&&S.cards.length&&cb){const R=rank(cb,cur),b=R[0],sel=$('tx-card').value;if(b.pct>0)info.push(`💳 Лучше платить: <b>${esc(b.c.name)}</b> — ${b.pct}%${b.gain!=null?` (+${money(b.gain)})`:''} · ${kStatus(b)}`);
  $('h-k').innerHTML=R.slice(0,4).map(x=>`<button type="button" data-hk="${x.c.id}" class="${sel==x.c.id?'on':''}">${esc(x.c.name)} · ${x.pct}%</button>`).join('')}
 $('h-b').innerHTML=info.join('<br>');
 $('h-d').innerHTML=['Сегодня','Вчера','Позавчера'].map((l,i)=>{const d=new Date();d.setDate(d.getDate()-i);const v=ds(d);return`<button type="button" data-hd="${v}" class="${$('tx-date').value==v?'on':''}">${l}</button>`}).join('')}
$('tx-date').onchange=hints;
