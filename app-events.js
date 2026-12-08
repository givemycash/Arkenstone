// События: закрытие/свайп модалок, глобальный роутер кликов (data-атрибуты), FAB
// (часть приложения «Premium Finance», порядок загрузки см. в index.html и NOTES.md)

// modals: close animation, backdrop tap, swipe
function closeM(d){if(!d.open)return;d.style.transition='transform .26s cubic-bezier(.4,0,1,1)';d.style.transform='translateY(100%)';setTimeout(()=>{d.close();d.style.transform=d.style.transition=''},250)}
document.querySelectorAll('dialog:not(#lock)').forEach(d=>{
 d.addEventListener('cancel',e=>{e.preventDefault();closeM(d)});
 d.addEventListener('click',e=>{if(e.target==d){const r=d.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)closeM(d)}});
 const h=d.querySelector('.hdl');let y0=0,dy=0,t0=0,on=false;
 h.addEventListener('touchstart',e=>{y0=e.touches[0].clientY;dy=0;t0=Date.now();on=true;d.style.transition='none'},{passive:true});
 h.addEventListener('touchmove',e=>{if(!on)return;dy=Math.max(0,e.touches[0].clientY-y0);d.style.transform=`translateY(${dy}px)`;e.preventDefault()},{passive:false});
 h.addEventListener('touchend',()=>{if(!on)return;on=false;if(dy>110||(dy/(Date.now()-t0)>.5&&dy>30))closeM(d);else{d.style.transition='transform .35s cubic-bezier(.16,1,.3,1)';d.style.transform='';setTimeout(()=>d.style.transition='',360)}})});

// global events (delegation)
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let x;
 if(x=q('[data-close]'))return closeM(x.closest('dialog'));
 if(q('[data-install]'))return openInstall();
 if(q('#inst-go'))return doInstall();
 if(q('#calFull')){
  if(q('[data-calclose]'))return calClose();
  if(x=q('[data-cal]'))return calNav(+x.dataset.cal);
  if(x=q('[data-cf]')){cal.f=x.dataset.cf;hap(5);return calRender()}
  if(x=q('[data-day]')){cal.sel=x.dataset.day;hap(6);calFull();return $('dayp').scrollIntoView({behavior:'smooth',block:'nearest'})}
  if(x=q('[data-addday]'))return openTx({date:x.dataset.addday,type:cal.f=='all'?'expense':cal.f});
  if(x=q('[data-dk]')){const p=x.parentElement,r=p.querySelectorAll('[data-tx]');if(r.length==1)openTx({id:r[0].dataset.tx});else p.classList.toggle('op');return}
 }else if(q('#calc')){if(x=q('[data-cal]'))return calNav(+x.dataset.cal);x=q('[data-day]');return calOpen(x?x.dataset.day:null)}
 if(x=q('[data-tab]'))return setTab(x.dataset.tab);
 if(x=q('[data-sec]'))return secAct(x.dataset.sec);
 if(q('[data-cardsclose]'))return ovClose($('cardsFull'),$('cardsw'));
 if(q('[data-cardnew]'))return openCard();
 if(x=q('[data-card]'))return openCard(x.dataset.card);
 if(x=q('[data-cwc]')){cw.cat=x.dataset.cwc;hap(5);cardsW();if(cardsOpen())cardsFull();return}
 if(x=q('[data-hk]')){$('tx-card').value=x.dataset.hk;hap(4);return hints()}
 if(x=q('[data-cr]')){chr=+x.dataset.cr;hap(5);return chart()}
 if(q('[data-cardsopen]')){cardsFull();return ovOpen($('cardsFull'),$('cardsw'))}
 if(x=q('[data-gadd]'))return openTx({type:'saving',cat:x.dataset.gadd});
 if(x=q('[data-gopen]'))return openGoal(x.dataset.gopen);
 if(q('[data-goal]'))return openGoal();
 if(x=q('[data-hc]')){$('tx-cat').value=x.dataset.hc;hap(4);return hints()}
 if(x=q('[data-ha]')){$('tx-amt').value=x.dataset.ha;hap(4);return hints()}
 if(x=q('[data-hd]')){$('tx-date').value=x.dataset.hd;hap(4);return hints()}
 if(x=q('[data-exp]'))return exportData(x.dataset.exp);
 if(q('#imp-btn'))return $('imp').click();
 if(x=q('[data-add]'))return openTx({type:x.dataset.add});
 if(x=q('[data-new]'))return openNew(x.dataset.new);
 if(x=q('[data-tx]'))return openTx({id:x.dataset.tx});
 if(x=q('[data-cat]'))return openCat(x.dataset.type,x.dataset.cat);
 if(x=q('#seg button')){S.historyFilter=x.dataset.f;hap(5);try{put()}catch(_){}return hist()}});
$('fab').onclick=()=>openTx({type:tab=='income'||tab=='expense'||tab=='saving'?tab:'expense'});
$('hist-more').onclick=()=>{histAll=!histAll;hap(5);hist()};
$('more').onclick=()=>{const on=$('fold').classList.toggle('on');$('more').classList.toggle('on',on)};
