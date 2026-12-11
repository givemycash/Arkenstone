// Карты и кешбэк: расчёт выгоды, виджет «Чем платить?», формы карт
// (часть приложения «Premium Finance», порядок загрузки см. в index.html и NOTES.md)

// ---------- cards & cashback ----------
const CP=[['#3d4157','#12131a'],['#f0d28c','#9a6b20'],['#34d6a0','#0a5e43'],['#6b97ff','#1b2f78'],['#ff7a8b','#7a1226'],['#ad82ff','#3b1c86'],['#ffa24d','#c2255c'],['#7ee8fa','#2563a8']];
const cw={cat:null,amt:0},cardsOpen=()=>$('cardsFull').style.display=='block';
const cardGrad=c=>BANKMAP[c.bank]&&c.bank!='other'?BANKMAP[c.bank].c:CP[c.col|0],cpv=c=>{const g=cardGrad(c);return`--c1:${g[0]};--c2:${g[1]}`};
const baseOf=c=>c.baseOn?+c.base||0:0;
// правила карты, подходящие под категорию покупки (включая «На всё»), лучшие первыми
const matchRules=(c,cb)=>c.rules.filter(r=>r.pct>0&&(r.cat==cb||r.cat==ALL)).sort((a,b)=>b.pct-a.pct);
// быстрые кнопки категорий: сначала те, что есть у ваших карт, затем популярные
const cbTop=n=>{const k={};S.cards.forEach(c=>c.rules.forEach(r=>{if(CBP.includes(r.cat))k[r.cat]=(k[r.cat]||0)+1}));
 const own=Object.entries(k).sort((a,b)=>b[1]-a[1]||CBP.indexOf(a[0])-CBP.indexOf(b[0])).map(x=>x[0]);
 return[...own,...POP.filter(x=>!own.includes(x)),...CBP.filter(x=>!own.includes(x)&&!POP.includes(x))].slice(0,n)};
const curCat=()=>CBP.includes(cw.cat)?cw.cat:cbTop(1)[0];
const cbChips=n=>{const l=cbTop(n),c=curCat();if(!l.includes(c))l[l.length-1]=c;return l};
// кешбэк за покупку: правила по очереди (лучшее первым), когда лимит правила кончился — следующее, затем базовый
function applyTx(c,cb,amount,used){let rest=amount,e=0;
 for(const r of matchRules(c,cb)){if(rest<=1e-9)break;const key=c.id+'|'+r.cat,u=used[key]||0,cap=r.limit>0?Math.max(0,r.limit-u):Infinity;if(cap<=0)continue;
  const full=rest*r.pct/100;if(full<=cap){used[key]=u+full;e+=full;rest=0}else{used[key]=u+cap;e+=cap;rest-=cap*100/r.pct}}
 return e+rest*baseOf(c)/100}
function earnedMap(m){const used={},byCard={};let total=0;
 S.transactions.filter(t=>t.type=='expense'&&t.card&&t.date.startsWith(m)).sort((a,b)=>a.date.localeCompare(b.date)||a.id-b.id).forEach(t=>{const c=S.cards.find(x=>x.id==t.card);if(!c)return;
  const e=applyTx(c,cbOf(t),t.amount,used);total+=e;byCard[c.id]=(byCard[c.id]||0)+e});return{used,total,byCard}}
function rank(cb,A=0){const em=earnedMap(ym());
 return S.cards.map(c=>{let r=null,left=null;const rs=matchRules(c,cb);
  for(const x of rs){const u=em.used[c.id+'|'+x.cat]||0,l=x.limit>0?Math.max(0,x.limit-u):null;if(l!==null&&l<=0)continue;r=x;left=l;break}
  const ex=!r&&rs.length>0,pct=r?r.pct:baseOf(c),gain=A>0?applyTx(c,cb,A,{...em.used}):null;
  return{c,pct,left,ex,r,gain}}).sort((a,b)=>(A>0?b.gain-a.gain:b.pct-a.pct)||b.pct-a.pct||(b.left??1e9)-(a.left??1e9))}
const kStatus=x=>x.ex?`лимит исчерпан${x.c.baseOn?` · база ${x.c.base}%`:''}`:x.left!==null?`осталось ${money(x.left)} лимита`:x.r?'без лимита':x.c.baseOn?'базовый кешбэк':'нет кешбэка';
// ---------- кардхолдер: карты лежат в кармашке, выбранная «достаётся» и показывает категории ----------
const ruleName=r=>r.cat==ALL?'На всё (любые покупки)':r.cat;
function holderHTML(){const n=S.cards.length,pk=n>6?46:n>4?54:62,H=18+(n-1)*pk+86+66;
 return`<div class="chp" id="chp" style="height:${H}px"><div class="chp-in">${S.cards.map((c,i)=>`<div class="hc${c.id==cw.sel?' sel':''}" data-pick="${c.id}" style="${cpv(c)};top:${18+i*pk}px;z-index:${c.id==cw.sel?20:i+1}"><div class="hc-t"><b>${bankLogo(c,26)}<span>${esc(c.name)}</span></b><i>•••• ${esc(c.last4||'····')}</i></div><div class="hc-r">${c.baseOn?`<em>${c.base}% база</em>`:''}${[...c.rules].sort((a,b)=>b.pct-a.pct).slice(0,3).map(r=>`<em>${esc(ruleName(r))} ${r.pct}%</em>`).join('')}</div></div>`).join('')}</div><div class="chp-f"><button data-cardnew>＋ Добавить карту</button></div></div>`}
// выдвинутая карта: категории и проценты, остатки лимитов, действия
function faceHTML(c){if(!c)return'';const em=earnedMap(ym()),rs=[...c.rules].sort((a,b)=>b.pct-a.pct);
 return`<div class="cdf" style="${cpv(c)}"><div class="cdf-t">${bankLogo(c,46)}<div><b>${esc(c.name)}</b><span>•••• ${esc(c.last4||'····')} · RUB</span></div><em class="cdf-e">+${money(em.byCard[c.id]||0)}<small>за месяц</small></em></div>
 ${c.baseOn?`<div class="cdf-b"><span>Базовый кешбэк на остальные покупки</span><b>${c.base}%</b></div>`:''}
 <div class="cdf-h">Кешбэк по категориям</div>
 ${rs.length?rs.map(r=>{const u=em.used[c.id+'|'+r.cat]||0;return`<div class="cdr"><div class="cdr-n"><span>${esc(ruleName(r))}</span>${r.limit>0?`<small>осталось ${money(Math.max(0,r.limit-u))} из ${money(r.limit)}</small><div class="cdr-bar"><i style="width:${Math.min(100,u/r.limit*100)}%"></i></div>`:'<small>без лимита</small>'}</div><b>${r.pct}%</b></div>`}).join(''):'<div class="cdf-n">Правил по категориям нет'+(c.baseOn?'':', базового кешбэка тоже. Нажмите «Изменить», чтобы добавить')+'.</div>'}
 </div><div class="cdf-a"><button class="btn" data-cedit="${c.id}">✎ Изменить</button><button class="btn d" data-cdel="${c.id}">🗑 Удалить</button></div>`}
// выбор карты без перерисовки всего экрана, чтобы карта плавно выезжала
function pickCard(id,keep){cw.sel=(!keep&&cw.sel==id)?null:id;document.querySelectorAll('#chp .hc').forEach(h=>{const on=h.dataset.pick==cw.sel;h.classList.toggle('sel',on);h.style.zIndex=on?20:[...h.parentNode.children].indexOf(h)+1});
 const d=$('cd-detail');if(d){d.innerHTML=cw.sel?faceHTML(S.cards.find(c=>c.id==cw.sel)):'';if(cw.sel){d.classList.remove('in');void d.offsetWidth;d.classList.add('in');setTimeout(()=>d.scrollIntoView({behavior:'smooth',block:'nearest'}),60)}}hap(6)}
document.addEventListener('click',e=>{let x;
 if(x=e.target.closest('[data-pick]')){pickCard(x.dataset.pick);return}
 if(x=e.target.closest('[data-pickgo]')){pickCard(x.dataset.pickgo,true);const h=$('chp');if(h)h.scrollIntoView({behavior:'smooth',block:'center'});return}
 if(x=e.target.closest('[data-cedit]')){openCard(x.dataset.cedit);return}
 if(x=e.target.closest('[data-cdel]')){const id=x.dataset.cdel;cw.sel=null;undoable('Карта удалена',()=>{S.cards=S.cards.filter(c=>c.id!=id);S.transactions.forEach(t=>{if(t.card==id){delete t.card;delete t.cbcat}});save()})}});
function cardsW(){const el=$('cardsw');if(!el)return;
 if(!S.cards.length){el.innerHTML='<h2>Чем платить?</h2><div class="sm" style="margin-top:6px;font-weight:600">Добавьте карты с кешбэком — подскажем, какая выгоднее для каждой покупки</div><button class="btn p" style="width:100%;margin-top:14px" data-cardnew>+ Добавить карту</button>';return}
 const cat=curCat(),b=rank(cat)[0];
 el.innerHTML=`<div class="cwt" data-cardsopen><div style="min-width:0"><h2>Чем платить?</h2><div class="cwn">${bankLogo(b.c,26)}<span>${esc(b.c.name)}</span></div><div class="cwp"><b>${b.pct}%</b>${esc(cat)} · ${kStatus(b)}</div></div><div class="ms">${S.cards.slice(0,3).map((c,i)=>`<i style="${cpv(c)};--i:${i}"></i>`).join('')}</div></div>
 <div class="hint">${cbChips(8).map(c=>`<button data-cwc="${esc(c)}" class="${c==cat?'on':''}">${esc(c)}</button>`).join('')}</div>`}
function cardsRes(){const cat=curCat(),R=rank(cat,cw.amt);
 $('cw-res').innerHTML=R.map((x,i)=>`<div class="c rk press${i?'':' top1'}" data-pickgo="${x.c.id}">${bankLogo(x.c,42)}<div class="m"><b>${esc(x.c.name)}</b><span>${kStatus(x)}</span></div><div class="rv"><b>${x.pct}%</b>${x.gain!=null?`<small>+${money(x.gain)}</small>`:''}</div>${i||!(x.pct>0)?'':'<em class="crown">Лучшая</em>'}</div>`).join('')}
function cardsFull(){if(cw.sel&&!S.cards.some(c=>c.id==cw.sel))cw.sel=null;const st=$('cdi').scrollTop,m=ym(),em=earnedMap(m),cat=curCat();let pot=0;
 S.transactions.filter(t=>t.type=='expense'&&t.date.startsWith(m)).forEach(t=>{const cb=cbOf(t);pot+=t.amount*Math.max(0,...S.cards.map(c=>{const rs=matchRules(c,cb);return rs.length?rs[0].pct:baseOf(c)}))/100});
 $('cdi').innerHTML=`<div class="hdl"></div><div class="ch big"><div style="text-align:left"><b>Мои карты</b></div><button data-cardnew aria-label="Добавить">＋</button><button data-cardsclose aria-label="Закрыть">✕</button></div>
 ${S.cards.length?holderHTML():'<div class="emp"><div class="e">💳</div>Добавьте первую карту кнопкой ＋</div>'}<div id="cd-detail" class="${cw.sel?'in':''}">${cw.sel?faceHTML(S.cards.find(c=>c.id==cw.sel)):''}</div>
 <div class="sec"><h2>Чем платить?</h2></div><div class="f"><label>Сумма покупки (необязательно)</label><input id="cw-a" type="number" inputmode="decimal" min="0" placeholder="Например, 3000" value="${cw.amt||''}"></div>
 <div class="f"><label>Категория покупки</label><select id="cw-sel">${CBP.map(c=>`<option value="${esc(c)}" ${c==cat?'selected':''}>${esc(c)}</option>`).join('')}</select></div>
 <div class="hint wrap" style="margin:0 0 14px">${cbChips(8).map(c=>`<button data-cwc="${esc(c)}" class="${c==cat?'on':''}">${esc(c)}</button>`).join('')}</div><div id="cw-res"></div>
 ${S.cards.length?`<div class="sec"><h2>Кешбэк за месяц</h2></div><div class="chips" style="grid-template-columns:1fr 1fr"><div class="g"><h2>Заработано</h2><b>+${money(em.total)}</b></div><div class="r"><h2>Упущено до</h2><b>${money(Math.max(0,pot-em.total))}</b></div></div>
 ${S.cards.map(c=>`<div class="c kp"><div class="top"><b class="kn">${bankLogo(c,22)}<span>${esc(c.name)}</span></b><span class="g sm">+${money(em.byCard[c.id]||0)}</span></div>${c.rules.filter(r=>r.limit>0).map(r=>{const u=em.used[c.id+'|'+r.cat]||0;return`<div class="kl"><span>${esc(r.cat)} · ${r.pct}%</span><em>${money(u)} / ${money(r.limit)}</em><div class="bar"><i style="width:${Math.min(100,u/r.limit*100)}%"></i></div></div>`}).join('')}</div>`).join('')}
 <p class="mu sm" style="font-weight:500;margin-top:6px">Кешбэк считается по операциям, где выбрана карта. Категорию кешбэка выбирайте в операции вместе с картой. Правила и лимиты вы задаёте вручную.</p>`:''}`;
 $('cdi').scrollTop=st;cardsRes();$('cw-a').oninput=e=>{cw.amt=parseFloat(e.target.value)||0;cardsRes()};$('cw-sel').onchange=e=>{cw.cat=e.target.value;hap(5);cardsW();cardsFull()}}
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
function fillCb(sel){$('tx-cb').innerHTML='<option value="">Не выбрана</option>'+CBP.map(c=>`<option value="${esc(c)}" ${c==sel?'selected':''}>${esc(c)}</option>`).join('')}
// card editor
$('k-bk').innerHTML=BANKS.map(b=>`<button type="button" data-bk="${b.k}">${bankLogo({bank:b.k},40)}<span${b.n.length>12?' style="font-size:9px"':''}>${esc(b.n)}</span></button>`).join('');
function pickBank(k){$('k-bank').value=k;$('k-bk').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.bk==k));$('k-oth').style.display=k=='other'?'':'none'}
$('k-bk').onclick=e=>{const b=e.target.closest('button');if(!b)return;pickBank(b.dataset.bk);hap(4);if(b.dataset.bk=='other')setTimeout(()=>$('k-oname').focus(),60)};
$('k-bon').onchange=()=>{$('k-bw').style.display=$('k-bon').checked?'':'none';if($('k-bon').checked&&!$('k-base').value)$('k-base').value=1};
function ruleRow(r={}){const known=CB.includes(r.cat),ph=known?'':`<option value="" selected>${r.cat?'⚠ Выберите (было: '+esc(r.cat)+')':'Категория…'}</option>`;
 return`<div class="rl"><select>${ph}${CB.map(c=>`<option ${c==r.cat?'selected':''} value="${esc(c)}">${c==ALL?'На всё (любые покупки)':esc(c)}</option>`).join('')}</select><input type="number" step="0.1" min="0" max="100" placeholder="%" value="${r.pct||''}"><input type="number" min="0" placeholder="лимит ₽" value="${r.limit||''}"><button type="button" data-rx aria-label="Удалить">✕</button></div>`}
$('k-rules').onclick=e=>{const b=e.target.closest('[data-rx]');if(b)b.parentElement.remove()};$('k-addr').onclick=()=>$('k-rules').insertAdjacentHTML('beforeend',ruleRow());
function openCard(id){const c=id?S.cards.find(x=>x.id==id):null;$('fCard').reset();$('k-id').value=c?c.id:'';$('k-h').textContent=c?'Карта':'Новая карта';
 pickBank(c?c.bank:'');$('k-oname').value=c&&c.bank=='other'?(c.oname!==undefined?c.oname:c.name):'';$('k-name').value=c?c.sub||'':'';$('k-l4').value=c?c.last4||'':'';
 $('k-bon').checked=!!(c&&c.baseOn);$('k-base').value=c&&c.base?c.base:1;$('k-bw').style.display=$('k-bon').checked?'':'none';
 $('k-rules').innerHTML=c&&c.rules.length?c.rules.map(ruleRow).join(''):ruleRow();$('k-del').style.display=c?'block':'none';$('dCard').showModal();hap(5)}
$('fCard').onsubmit=e=>{e.preventDefault();const id=$('k-id').value,bank=$('k-bank').value;if(!bank)return alert('Выберите банк');
 const oname=$('k-oname').value.trim(),sub=$('k-name').value.trim();if(bank=='other'&&!oname)return alert('Введите название банка');
 const rules=[],seen=new Set();let miss=false;
 $('k-rules').querySelectorAll('.rl').forEach(r=>{const cat=r.querySelector('select').value,[p,l]=[...r.querySelectorAll('input')].map(i=>parseFloat(i.value)||0);if(!(p>0))return;if(!cat){miss=true;return}if(!seen.has(cat)){seen.add(cat);rules.push({cat,pct:p,limit:l})}});
 if(miss)return alert('Выберите категорию кешбэка для каждого правила');
 const baseOn=$('k-bon').checked,base=baseOn?Math.max(0,parseFloat($('k-base').value)||0):0;if(baseOn&&!(base>0))return alert('Укажите процент базового кешбэка или снимите галочку');
 const bn=bank=='other'?oname:BANKMAP[bank].n,o={bank,oname:bank=='other'?oname:undefined,sub,name:(bn+(sub?' '+sub:'')).slice(0,40),last4:$('k-l4').value.replace(/\D/g,'').slice(0,4),base,baseOn,rules};
 if(id){Object.assign(S.cards.find(c=>c.id==id)||{},o)}else S.cards.push({id:Date.now(),col:0,...o});save();closeM($('dCard'));hap(18)};
$('k-del').onclick=()=>{const id=$('k-id').value;closeM($('dCard'));undoable('Карта удалена',()=>{S.cards=S.cards.filter(c=>c.id!=id);S.transactions.forEach(t=>{if(t.card==id){delete t.card;delete t.cbcat}});save()})};
