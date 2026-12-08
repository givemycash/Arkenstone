// Цели копилки: прогноз, карточки целей, форма цели, праздник при достижении
// (часть приложения «Premium Finance», порядок загрузки см. в index.html и NOTES.md)

// ---------- goals ----------
const hue=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))%360;return h},dtp=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)},fd=d=>`${d.getDate()} ${MN[d.getMonth()]} ${d.getFullYear()}`;
$('gip').innerHTML=['🎯','🏝️','💍','🛟','🏠','🚗','✈️','🎓','💻','📱','🎁','💎','👶','🐕','🏋️','🎸','🏥','🛋️'].map(i=>`<button type="button" data-i="${i}">${i}</button>`).join('');
$('gip').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('g-ic').value=b.dataset.i;$('gip').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x==b));hap(5)};
function goalInfo(g){const saved=sum('saving',g.name),left=Math.max(0,g.target-saved),pct=Math.min(100,Math.floor(saved/g.target*100));
 if(left<=0)return{saved,pct:100,txt:'🎉 Цель достигнута!',cls:'ok'};
 const L=S.transactions.filter(t=>t.type=='saving'&&t.category==g.name);let txt,cls='';
 if(!L.length)txt='Добавьте взнос — покажем прогноз';
 else{const first=L.map(t=>t.date).sort()[0],days=Math.max(14,Math.round((new Date()-dtp(first))/864e5)+1),need=Math.ceil(left/(saved/days)),far=!isFinite(need)||need>18250,eta=new Date();if(!far)eta.setDate(eta.getDate()+need);
  txt=far?'Прогноз: очень нескоро':'Прогноз: '+fd(eta);
  if(g.deadline){cls=!far&&eta<=dtp(g.deadline)?'ok':'late';txt+=cls=='ok'?' ✓ успеваете':' · позже срока'}}
 if(g.deadline){const dd=dtp(g.deadline),t0=new Date();t0.setHours(0,0,0,0);if(dd<t0)txt+=`<br>Срок истёк ${fd(dd)}`;else{const mo=Math.max(1,(dd-new Date())/2629800000);txt+=`<br>Нужно ≈ ${money(Math.ceil(left/mo))}/мес до ${fd(dd)}`}}
 return{saved,pct,txt,cls}}
let renderGoals=function(){const el=$('goals');if(!el)return;
 if(!S.goals.length){el.innerHTML='<div class="c gl-e"><div class="e">🎯</div><b>Поставьте первую цель</b><span>Отпуск, машина, подушка безопасности — покажем прогресс и дату достижения</span><button class="btn p" style="width:100%" data-goal>+ Новая цель</button></div>';return}
 el.innerHTML=S.goals.map(g=>{const i=goalInfo(g),h=hue(g.name),C=263.9;
  return`<div class="c goal press" data-gopen="${g.id}" style="--gc:${h}"><div class="gring" style="position:relative"><svg viewBox="0 0 100 100"><defs><linearGradient id="gg${g.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h} 95% 72%)"/><stop offset="1" stop-color="hsl(${(h+45)%360} 85% 55%)"/></linearGradient></defs><circle class="gb" cx="50" cy="50" r="42"/><circle class="gp" cx="50" cy="50" r="42" stroke="url(#gg${g.id})" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-o="${C*(1-i.pct/100)}"/></svg><div class="gem">${esc(g.emoji||'🎯')}</div><div class="gpc">${i.pct}%</div></div>
  <div class="gi"><b>${esc(g.name)}</b><div class="gsum"><span>${money(i.saved)}</span> из ${money(g.target)}</div><div class="gf ${i.cls}">${i.txt}</div></div><button class="gplus" data-gadd="${esc(g.name)}" aria-label="Взнос">+</button></div>`}).join('');
 requestAnimationFrame(()=>requestAnimationFrame(()=>el.querySelectorAll('.gp').forEach(c=>c.style.strokeDashoffset=c.dataset.o)))}
function openGoal(id){const g=id?S.goals.find(x=>x.id==id):null;$('fGoal').reset();$('g-id').value=g?g.id:'';$('g-h').textContent=g?'Цель':'Новая цель';
 $('g-name').value=g?g.name:'';$('g-name').readOnly=!!g;$('g-t').value=g?g.target:'';$('g-d').value=(g&&g.deadline)||'';$('g-ic').value=g?g.emoji:'🎯';
 $('gip').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.i==$('g-ic').value));$('g-sf').style.display=g?'none':'';$('g-del').style.display=g?'block':'none';$('dGoal').showModal();hap(5)}
$('fGoal').onsubmit=e=>{e.preventDefault();const id=$('g-id').value,name=$('g-name').value.trim(),target=parseFloat($('g-t').value),ic=$('g-ic').value,d=$('g-d').value||null;
 if(!(target>0))return alert('Укажите сумму цели');
 if(id){const g=S.goals.find(x=>x.id==id);if(g){g.target=target;g.deadline=d;g.emoji=ic;S.categoryIcons[g.name]=ic}}
 else{if(!name)return;if(S.savingCategories.some(c=>c.toLowerCase()==name.toLowerCase()))return alert('Категория сбережений с таким названием уже есть');
  S.savingCategories.push(name);S.categoryIcons[name]=ic;S.goals.push({id:Date.now(),name,target,deadline:d,emoji:ic});const s0=parseFloat($('g-s').value);if(s0>0)S.transactions.push({id:Date.now()+1,type:'saving',category:name,amount:Math.round(s0*100)/100,date:today()})}
 save();closeM($('dGoal'));hap(18)};
$('g-del').onclick=()=>{if(!confirm('Удалить цель? Накопленные операции останутся в категории.'))return;S.goals=S.goals.filter(g=>g.id!=$('g-id').value);save();closeM($('dGoal'))};

const _rg=renderGoals;renderGoals=function(){_rg();if(!$('goals'))return;S.goals.forEach(g=>{const i=goalInfo(g),k=S.celebrated.indexOf(g.id);
 if(i.pct>=100&&k<0){S.celebrated.push(g.id);persist();setTimeout(()=>{confetti();toast(`🎉 Цель «${g.name}» достигнута!`);hap([30,40,60])},550)}else if(i.pct<100&&k>=0){S.celebrated.splice(k,1);persist()}})};
