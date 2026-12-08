// Карты и кешбэк: расчёт выгоды, виджет «Чем платить?», формы карт
// (часть приложения «Premium Finance», порядок загрузки см. в index.html и NOTES.md)

// ---------- cards & cashback ----------
const CP=[['#3d4157','#12131a'],['#f0d28c','#9a6b20'],['#34d6a0','#0a5e43'],['#6b97ff','#1b2f78'],['#ff7a8b','#7a1226'],['#ad82ff','#3b1c86'],['#ffa24d','#c2255c'],['#7ee8fa','#2563a8']];
const cw={cat:null,amt:0},cardsOpen=()=>$('cardsFull').style.display=='block',cpv=c=>`--c1:${CP[c.col|0][0]};--c2:${CP[c.col|0][1]}`;
const topCats=n=>{const c={};S.transactions.filter(t=>t.type=='expense').forEach(t=>c[t.category]=(c[t.category]||0)+1);return[...Object.entries(c).sort((a,b)=>b[1]-a[1]).map(x=>x[0]),...S.expenseCategories].filter((x,i,a)=>S.expenseCategories.includes(x)&&a.indexOf(x)==i).slice(0,n)};
const curCat=()=>S.expenseCategories.includes(cw.cat)?cw.cat:topCats(1)[0];
function earnedMap(m){const used={},byCard={};let total=0;
 S.transactions.filter(t=>t.type=='expense'&&t.card&&t.date.startsWith(m)).sort((a,b)=>a.date.localeCompare(b.date)||a.id-b.id).forEach(t=>{const c=S.cards.find(x=>x.id==t.card);if(!c)return;const r=c.rules.find(r=>r.cat==t.category);let e;
  if(r){const key=c.id+'|'+r.cat,u=used[key]||0,cap=r.limit>0?Math.max(0,r.limit-u):Infinity,full=t.amount*r.pct/100,g=Math.min(full,cap);used[key]=u+g;e=g+(full>cap?(t.amount-cap*100/r.pct)*c.base/100:0)}else e=t.amount*c.base/100;
  total+=e;byCard[c.id]=(byCard[c.id]||0)+e});return{used,total,byCard}}
function rank(cat,A=0){const em=earnedMap(ym());
 return S.cards.map(c=>{const r=c.rules.find(r=>r.cat==cat);let pct=c.base,left=null,ex=false;
  if(r){const u=em.used[c.id+'|'+r.cat]||0;left=r.limit>0?Math.max(0,r.limit-u):null;if(left!==null&&left<=0)ex=true;else pct=r.pct}
  let gain=null;if(A>0){const full=A*pct/100;gain=(r&&!ex&&left!==null&&full>left)?left+(A-left*100/pct)*c.base/100:full}
  return{c,pct,left,ex,r,gain}}).sort((a,b)=>(A>0?b.gain-a.gain:b.pct-a.pct)||b.pct-a.pct||(b.left??1e9)-(a.left??1e9))}
const kStatus=x=>x.ex?`лимит исчерпан · база ${x.c.base}%`:x.left!==null?`осталось ${money(x.left)} лимита`:x.r?'без лимита':'базовый кешбэк';
function cardEl(c){return`<div class="wc" data-card="${c.id}" style="${cpv(c)}"><div class="wc-t"><b>${esc(c.name)}</b><span>${c.base}% на всё</span></div><div class="wc-r">${c.rules.slice(0,3).map(r=>`<em>${esc(r.cat)} ${r.pct}%</em>`).join('')}</div><div class="wc-b"><span>•••• ${esc(c.last4||'····')}</span><span>RUB</span></div></div>`}
function cardsW(){const el=$('cardsw');if(!el)return;
 if(!S.cards.length){el.innerHTML='<h2>Чем платить?</h2><div class="sm" style="margin-top:6px;font-weight:600">Добавьте карты с кешбэком — подскажем, какая выгоднее для каждой покупки</div><button class="btn p" style="width:100%;margin-top:14px" data-cardnew>+ Добавить карту</button>';return}
 const cat=curCat(),b=rank(cat)[0];
 el.innerHTML=`<div class="cwt" data-cardsopen><div style="min-width:0"><h2>Чем платить?</h2><div class="cwn">${esc(b.c.name)}</div><div class="cwp"><b>${b.pct}%</b>${esc(cat)} · ${kStatus(b)}</div></div><div class="ms">${S.cards.slice(0,3).map((c,i)=>`<i style="${cpv(c)};--i:${i}"></i>`).join('')}</div></div>
 <div class="hint">${topCats(8).map(c=>`<button data-cwc="${esc(c)}" class="${c==cat?'on':''}">${esc(c)}</button>`).join('')}</div>`}
function cardsRes(){const cat=curCat(),R=rank(cat,cw.amt);
 $('cw-res').innerHTML=R.map((x,i)=>`<div class="c rk${i?'':' top1'}" style="${cpv(x.c)}"><div class="rkc"></div><div class="m"><b>${esc(x.c.name)}</b><span>${kStatus(x)}</span></div><div class="rv"><b>${x.pct}%</b>${x.gain!=null?`<small>+${money(x.gain)}</small>`:''}</div>${i?'':'<em class="crown">Лучшая</em>'}</div>`).join('')}
function cardsFull(){const st=$('cdi').scrollTop,m=ym(),em=earnedMap(m),cat=curCat();let pot=0;
 S.transactions.filter(t=>t.type=='expense'&&t.date.startsWith(m)).forEach(t=>{pot+=t.amount*Math.max(0,...S.cards.map(c=>{const r=c.rules.find(r=>r.cat==t.category);return r?r.pct:c.base}))/100});
 $('cdi').innerHTML=`<div class="hdl"></div><div class="ch big"><div style="text-align:left"><b>Мои карты</b></div><button data-cardnew aria-label="Добавить">＋</button><button data-cardsclose aria-label="Закрыть">✕</button></div>
 <div class="wcs">${S.cards.map(cardEl).join('')||'<div class="emp"><div class="e">💳</div>Добавьте первую карту кнопкой ＋</div>'}</div>
 <div class="sec"><h2>Чем платить?</h2></div><div class="f"><label>Сумма покупки (необязательно)</label><input id="cw-a" type="number" inputmode="decimal" min="0" placeholder="Например, 3000" value="${cw.amt||''}"></div>
 <div class="hint wrap" style="margin:0 0 14px">${S.expenseCategories.map(c=>`<button data-cwc="${esc(c)}" class="${c==cat?'on':''}">${esc(c)}</button>`).join('')}</div><div id="cw-res"></div>
 ${S.cards.length?`<div class="sec"><h2>Кешбэк за месяц</h2></div><div class="chips" style="grid-template-columns:1fr 1fr"><div class="g"><h2>Заработано</h2><b>+${money(em.total)}</b></div><div class="r"><h2>Упущено до</h2><b>${money(Math.max(0,pot-em.total))}</b></div></div>
 ${S.cards.map(c=>`<div class="c kp"><div class="top"><b>${esc(c.name)}</b><span class="g sm">+${money(em.byCard[c.id]||0)}</span></div>${c.rules.filter(r=>r.limit>0).map(r=>{const u=em.used[c.id+'|'+r.cat]||0;return`<div class="kl"><span>${esc(r.cat)} · ${r.pct}%</span><em>${money(u)} / ${money(r.limit)}</em><div class="bar"><i style="width:${Math.min(100,u/r.limit*100)}%"></i></div></div>`}).join('')}</div>`).join('')}
 <p class="mu sm" style="font-weight:500;margin-top:6px">Кешбэк считается по операциям, где выбрана карта. Правила и лимиты вы задаёте вручную.</p>`:''}`;
 $('cdi').scrollTop=st;cardsRes();$('cw-a').oninput=e=>{cw.amt=parseFloat(e.target.value)||0;cardsRes()}}
function ovOpen(f,src){const r=src.getBoundingClientRect();f.style.display='block';f.classList.remove('open');Object.assign(f.style,{transition:'none',top:r.top+'px',left:r.left+'px',width:r.width+'px',height:r.height+'px',borderRadius:'24px',transform:''});f.getBoundingClientRect();f.style.transition='';document.body.style.overflow='hidden';hap(10);
 requestAnimationFrame(()=>{f.classList.add('open');Object.assign(f.style,{top:'0px',left:'0px',width:innerWidth+'px',height:innerHeight+'px',borderRadius:'0px'})})}
function ovClose(f,src){const r=src.getBoundingClientRect();f.classList.remove('open');Object.assign(f.style,{top:r.top+'px',left:r.left+'px',width:r.width+'px',height:r.height+'px',borderRadius:'24px',transform:''});hap(6);setTimeout(()=>{f.style.display='none';if(!calIsOpen()&&!cardsOpen())document.body.style.overflow=''},560)}
(()=>{const f=$('cardsFull');let y0=0,dy=0,t0=0,on=false;
 f.addEventListener('touchstart',e=>{if(!e.target.closest('.hdl'))return;y0=e.touches[0].clientY;dy=0;t0=Date.now();on=true;f.style.transition='none'},{passive:true});
 f.addEventListener('touchmove',e=>{if(!on)return;dy=Math.max(0,e.touches[0].clientY-y0);f.style.transform=`translateY(${dy}px) scale(${1-dy/2600})`;f.style.borderRadius=Math.min(dy/4,28)+'px';e.preventDefault()},{passive:false});
 f.addEventListener('touchend',()=>{if(!on)return;on=false;f.style.transition='';if(dy>110||(dy/(Date.now()-t0)>.5&&dy>30))ovClose(f,$('cardsw'));else{f.style.transform='';f.style.borderRadius='0px'}})})();
addEventListener('keydown',e=>{if(e.key=='Escape'&&cardsOpen()&&!document.querySelector('dialog[open]'))ovClose($('cardsFull'),$('cardsw'))});
addEventListener('resize',()=>{const f=$('cardsFull');if(cardsOpen()&&f.classList.contains('open')){f.style.width=innerWidth+'px';f.style.height=innerHeight+'px'}});
function fillCards(sel){$('tx-card').innerHTML='<option value="">Без карты</option>'+S.cards.map(c=>`<option value="${c.id}" ${c.id==sel?'selected':''}>${esc(c.name)}${c.last4?' ••'+esc(c.last4):''}</option>`).join('')}
// card editor
$('k-sw').innerHTML=CP.map((c,i)=>`<button type="button" data-sw="${i}" style="--c1:${c[0]};--c2:${c[1]}"></button>`).join('');
$('k-sw').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('k-col').value=b.dataset.sw;$('k-sw').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x==b));hap(4)};
function ruleRow(r={}){const cats=[...S.expenseCategories];if(r.cat&&!cats.includes(r.cat))cats.push(r.cat);
 return`<div class="rl"><select>${cats.map(c=>`<option ${c==r.cat?'selected':''} value="${esc(c)}">${esc(c)}</option>`).join('')}</select><input type="number" step="0.1" min="0" max="100" placeholder="%" value="${r.pct||''}"><input type="number" min="0" placeholder="лимит ₽" value="${r.limit||''}"><button type="button" data-rx aria-label="Удалить">✕</button></div>`}
$('k-rules').onclick=e=>{const b=e.target.closest('[data-rx]');if(b)b.parentElement.remove()};$('k-addr').onclick=()=>$('k-rules').insertAdjacentHTML('beforeend',ruleRow());
function openCard(id){const c=id?S.cards.find(x=>x.id==id):null;$('fCard').reset();$('k-id').value=c?c.id:'';$('k-h').textContent=c?'Карта':'Новая карта';$('k-name').value=c?c.name:'';$('k-l4').value=c?c.last4||'':'';$('k-base').value=c?c.base:1;
 $('k-col').value=c?c.col|0:0;$('k-sw').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.sw==$('k-col').value));$('k-rules').innerHTML=c?c.rules.map(ruleRow).join(''):ruleRow();$('k-del').style.display=c?'block':'none';$('dCard').showModal();hap(5)}
$('fCard').onsubmit=e=>{e.preventDefault();const id=$('k-id').value,rules=[],seen=new Set();
 $('k-rules').querySelectorAll('.rl').forEach(r=>{const cat=r.querySelector('select').value,[p,l]=[...r.querySelectorAll('input')].map(i=>parseFloat(i.value)||0);if(p>0&&!seen.has(cat)){seen.add(cat);rules.push({cat,pct:p,limit:l})}});
 const o={name:$('k-name').value.trim(),last4:$('k-l4').value.replace(/\D/g,'').slice(0,4),col:+$('k-col').value,base:Math.max(0,parseFloat($('k-base').value)||0),rules};if(!o.name)return;
 if(id){Object.assign(S.cards.find(c=>c.id==id)||{},o)}else S.cards.push({id:Date.now(),...o});save();closeM($('dCard'));hap(18)};
$('k-del').onclick=()=>{if(!confirm('Удалить карту? Операции останутся, но без привязки к карте.'))return;const id=$('k-id').value;S.cards=S.cards.filter(c=>c.id!=id);S.transactions.forEach(t=>{if(t.card==id)delete t.card});save();closeM($('dCard'))};
