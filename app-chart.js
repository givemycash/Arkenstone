// График баланса за период
// (часть приложения «Premium Finance», порядок загрузки см. в index.html и NOTES.md)

// ---------- balance chart ----------
let chr=30,chSig='',chD=null;
function chart(){const svg=$('ch-s');if(!svg)return;const n=chr,days=[];for(let i=n-1;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push(ds(d))}
 const dl={};let base=0;S.transactions.forEach(t=>{const v=t.type=='income'?t.amount:-t.amount;if(t.date<days[0])base+=v;else dl[t.date]=(dl[t.date]||0)+v});
 let run=base;const vals=days.map(d=>run+=dl[d]||0),diff=vals[n-1]-base,sig=n+'|'+vals.join(',')+S.theme;
 $('ch-r').querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.cr==n));
 const W=320,H=140,pt=16,pb=10,mn=Math.min(...vals),mx=Math.max(...vals),sp=mx-mn;chD={n,days,vals,diff,X:vals.map((_,i)=>i*W/(n-1)),Y:vals.map(v=>sp?pt+(1-(v-mn)/sp)*(H-pt-pb):H/2)};chDef();if(sig==chSig)return;chSig=sig;const X=chD.X,Y=chD.Y;
 let d=`M${X[0].toFixed(1)} ${Y[0].toFixed(1)}`;for(let i=0;i<n-1;i++){const m=((X[i]+X[i+1])/2).toFixed(1);d+=` C${m} ${Y[i].toFixed(1)} ${m} ${Y[i+1].toFixed(1)} ${X[i+1].toFixed(1)} ${Y[i+1].toFixed(1)}`}
 svg.style.color=diff>=0?'var(--green)':'var(--red)';
 svg.innerHTML=`<defs><linearGradient id="cgf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".38"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
 ${[.25,.55,.85].map(f=>`<line x1="0" x2="${W}" y1="${H*f}" y2="${H*f}" stroke="currentColor" stroke-opacity=".1" stroke-dasharray="3 5"/>`).join('')}
 <path class="ca" d="${d} L${W} ${H} L0 ${H}Z" fill="url(#cgf)"/><path class="cl" pathLength="1" d="${d}"/>
 <circle class="cdot" cx="${X[n-1]}" cy="${Y[n-1].toFixed(1)}" r="4.5"/><g id="ch-m" style="opacity:0"><line y1="0" y2="${H}" stroke="currentColor" stroke-opacity=".5" stroke-dasharray="3 4"/><circle r="5.5" fill="#fff" stroke="currentColor" stroke-width="3"/></g>`}
function chDef(){if(!chD)return;$('ch-v').textContent=money(chD.vals[chD.n-1]);$('ch-d').innerHTML=`${chD.diff>=0?'▲':'▼'} ${chD.diff>0?'+':''}${money(chD.diff)} за ${chD.n} дн.`;const m=$('ch-m');if(m)m.style.opacity=0}
(()=>{const svg=$('ch-s');const mv=e=>{if(!chD||!chD.X.length)return;const r=svg.getBoundingClientRect(),i=Math.max(0,Math.min(chD.n-1,Math.round((e.clientX-r.left)/r.width*(chD.n-1)))),m=$('ch-m');
 m.style.opacity=1;m.querySelector('line').setAttribute('x1',chD.X[i]);m.querySelector('line').setAttribute('x2',chD.X[i]);m.querySelector('circle').setAttribute('cx',chD.X[i]);m.querySelector('circle').setAttribute('cy',chD.Y[i]);
 $('ch-v').textContent=money(chD.vals[i]);$('ch-d').textContent=dlabel(chD.days[i])};
 svg.addEventListener('pointerdown',e=>{svg.setPointerCapture(e.pointerId);mv(e)});svg.addEventListener('pointermove',e=>{if(e.pointerType!='mouse'||e.buttons||true)mv(e)});
 ['pointerup','pointercancel','pointerleave'].forEach(t=>svg.addEventListener(t,chDef))})();
