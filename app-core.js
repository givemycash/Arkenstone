// Ядро: хелперы, состояние S, загрузка/сохранение (load/save), форматирование
// (часть приложения «Premium Finance», порядок загрузки см. в index.html и NOTES.md)

const $=id=>document.getElementById(id),K='financeMvpDataV6';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TY={income:{l:'Доходы',cl:'g',s:'+'},expense:{l:'Расходы',cl:'r',s:'−'},saving:{l:'Сбережения',cl:'b',s:''}};
const CK={income:'incomeCategories',expense:'expenseCategories',saving:'savingCategories'};
// Версия приложения. Увеличивайте при каждом обновлении: по ней приложение узнаёт, что вышла новая версия.
const APP_VERSION='2.2.0';
let S={transactions:[],incomeCategories:['Зарплата','Аванс','Кешбэк','% со счетов','Премии','Прочее'],expenseCategories:['Продукты','ЖКХ','Кредиты/долги','Связь','Вредные привычки','Развлечения/подарки','Инвестиции','Быт','Транспорт','Здоровье','Одежда/косметика','Другое'],savingCategories:['Инвестиции','Накопительные счета','Подушка безопасности'],goals:[],cards:[],celebrated:[],theme:'dark',privacy:false,userName:'Друг',userAvatar:null,monthlyBudget:0,categoryIcons:{},historyFilter:'all',readNotifications:[],lastBackup:0,backupEvery:14,catBudgets:{},period:{k:'month',from:'',to:''},fixedCats:['ЖКХ','Кредиты/долги','Связь']};
let cur={type:null,cat:null},histAll=false,lastBal=0,tab='overview';
const pad=n=>String(n).padStart(2,'0'),ds=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,today=()=>ds(new Date()),ym=()=>today().slice(0,7);
const money=n=>(n=Math.round((+n||0)*100)/100,n<0?'−':'')+new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(Math.abs(n)).replace(/\s/g,'\u00A0')+'\u00A0₽';
const MN=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
function dlabel(s){const[y,m,d]=s.split('-').map(Number),t=new Date();t.setHours(0,0,0,0);const x=new Date(y,m-1,d),yd=new Date(t);yd.setDate(t.getDate()-1);if(+x==+t)return'Сегодня';if(+x==+yd)return'Вчера';return`${d} ${MN[m-1]}${y!=t.getFullYear()?' '+y:''}`}
const plural=(n,a,b,c)=>{const m=n%10,h=n%100;return h>10&&h<20?c:m==1?a:m>1&&m<5?b:c};
const hap=(ms=8)=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
const sum=(t,c,p)=>S.transactions.filter(x=>x.type==t&&(!c||x.category==c)&&(!p||x.date.startsWith(p))).reduce((a,x)=>a+Math.round(x.amount*100),0)/100;

const DEF=JSON.stringify(S);
function load(raw){try{const p=raw!==undefined?raw:JSON.parse(localStorage.getItem(K)||'null');if(p&&typeof p=='object'){if(raw!==undefined)Object.assign(S,JSON.parse(DEF));Object.assign(S,p)}}catch(e){}
 ['incomeCategories','expenseCategories','savingCategories','readNotifications','goals','cards','celebrated'].forEach(k=>{if(!Array.isArray(S[k]))S[k]=[]});
 if(!S.categoryIcons||typeof S.categoryIcons!='object')S.categoryIcons={};
 const _cb=S.catBudgets&&typeof S.catBudgets=='object'&&!Array.isArray(S.catBudgets)?S.catBudgets:{};S.catBudgets=Object.fromEntries(Object.entries(_cb).map(([k,v])=>[k,+v]).filter(([k,v])=>v>0));
 const _p=S.period||{},_d=/^\d{4}-\d{2}-\d{2}$/;S.period={k:['month','prev','3m','year','all','custom'].includes(_p.k)?_p.k:'month',from:_d.test(_p.from)?_p.from:'',to:_d.test(_p.to)?_p.to:''};if(S.period.k=='custom'&&!(S.period.from&&S.period.to))S.period.k='month';
 S.fixedCats=Array.isArray(S.fixedCats)?S.fixedCats.filter(x=>typeof x=='string'):[];
 S.lastBackup=+S.lastBackup||0;S.backupEvery=[0,7,14,30].includes(+S.backupEvery)?+S.backupEvery:14;
 S.cards=S.cards.filter(c=>c&&typeof c=='object').map(c=>({...c,name:c.name||'Карта',bank:BANKMAP[c.bank]?c.bank:'other',baseOn:c.baseOn===undefined?+c.base>0:!!c.baseOn,rules:(Array.isArray(c.rules)?c.rules:[]).filter(r=>r&&r.cat).map(r=>({...r,cat:cbCanon(r.cat),pct:+r.pct||0,limit:+r.limit||0})),base:+c.base||0,col:Math.abs(c.col|0)%8}));
 S.goals=S.goals.filter(g=>g&&typeof g=='object'&&g.name&&+g.target>0);
 S.transactions=(Array.isArray(S.transactions)?S.transactions:[]).filter(t=>t&&CK[t.type]&&isFinite(parseFloat(t.amount))).map((t,i)=>({...t,id:t.id??Date.now()+i,amount:+t.amount,date:/^\d{4}-\d{2}-\d{2}$/.test(t.date)?t.date:today()}))}
let saveN=0;   // счётчик сохранений (нужен для отмены удаления)
function save(){saveN++;try{put()}catch(e){alert('Не удалось сохранить: закончилось место (возможно, из-за фото профиля).')}render()}
