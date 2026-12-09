// Экспорт и импорт: JSON и CSV, отправка файлов через «Поделиться»
// (часть приложения «Premium Finance», порядок загрузки см. в index.html и NOTES.md)

// ---------- export / import ----------
const TL={income:'Доход',expense:'Расход',saving:'Сбережение'},TR={'доход':'income','расход':'expense','сбережение':'saving','сбережения':'saving',income:'income',expense:'expense',saving:'saving'};
async function dl(name,text,mime){const f=new File([text],name,{type:mime});
 try{if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return true}}catch(e){if(e.name=='AbortError')return false}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},800);return true}
function exportData(kind){if(kind=='json'&&CRY.key&&!confirm('Резервная копия будет сохранена НЕ в зашифрованном виде. Продолжить?'))return;if(kind=='json'){const prev=S.lastBackup;S.lastBackup=Date.now();return dl(`finance-backup-${today()}.json`,JSON.stringify(S),'application/json').then(ok=>{if(ok===false)S.lastBackup=prev;else{persist();toast('Резервная копия сохранена ✓')}healthRender()})}
 const q=v=>'"'+String(v).replace(/"/g,'""')+'"',rows=[...S.transactions].sort(byNew).map(t=>[t.date,TL[t.type],q(t.category),String(t.amount).replace('.',',')].join(';'));
 dl(`finance-${today()}.csv`,'\uFEFF'+['Дата;Тип;Категория;Сумма',...rows].join('\r\n'),'text/csv')}
function parseCSV(t){t=t.replace(/^\uFEFF/,'');const d=(t.split(/\r?\n/)[0].match(/;/g)||[]).length?';':',',rows=[];let r=[],f='',q=false;
 for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}else if(c=='"')q=true;else if(c==d){r.push(f);f=''}else if(c=='\n'||c=='\r'){if(c=='\r'&&t[i+1]=='\n')i++;r.push(f);rows.push(r);r=[];f=''}else f+=c}
 if(f||r.length){r.push(f);rows.push(r)}return rows.filter(r=>r.some(x=>x.trim()))}
$('imp').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let t;try{t=await f.text()}catch(_){return alert('Не удалось прочитать файл')}
 if(/\.json$/i.test(f.name)||t.trim()[0]=='{'){try{const o=JSON.parse(t);if(!o||!Array.isArray(o.transactions))throw 0;
   if(!confirm(`Заменить все текущие данные резервной копией (${o.transactions.length} операций)?`))return;if(CRY.key){load(o);put();render();toast('Данные восстановлены')}else{localStorage.setItem(K,JSON.stringify(o));location.reload()}}catch(_){alert('Файл не похож на резервную копию этого приложения')}return}
 const rows=parseCSV(t);let ok=0,bad=0,id=Date.now();
 rows.forEach(r=>{let[d,ty,c,a]=r.map(x=>x.trim());const m=d&&d.match(/^(\d{4})-(\d{2})-(\d{2})$/)||(d&&d.match(/^(\d{2})\.(\d{2})\.(\d{4})$/)),type=TR[(ty||'').toLowerCase()],amt=parseFloat(String(a||'').replace(/[\s\u00A0]/g,'').replace(',','.'));
  if(!m||!type||!c||!(amt>0)){if(!/дата|date/i.test(d||''))bad++;return}
  const date=d.includes('.')?`${m[3]}-${m[2]}-${m[1]}`:d;if(!S[CK[type]].includes(c))S[CK[type]].push(c);S.transactions.push({id:id++,type,category:c,amount:Math.round(amt*100)/100,date});ok++});
 if(ok)save();alert(`Импортировано операций: ${ok}${bad?`\nПропущено строк: ${bad}`:''}`)};
