const stages = [['working','در انتظار عملیات'],['ready','آماده پرداخت'],['queue','صف پرداخت'],['suspended','معلق'],['paid','بایگانی']];
const stageNames = Object.fromEntries(stages);
const itemNames = {working:'در انتظار عملیات',ready:'آماده پرداخت',queue:'صف پرداخت',suspended:'معلق',paid:'پرداخت قطعی',unknown:'نامشخص'};
const roles = {
  admin:{label:'مدیر سامانه',pages:['dashboard','search','rahdari','working','ready','queue','suspended','paid','parties','contracts','reports','accounts','settings'],pay:true},
  operations:{label:'کارشناس عملیات',pages:['dashboard','search','rahdari','working','suspended','parties','contracts'],pay:false},
  finance:{label:'مسئول مالی',pages:['dashboard','search','ready','queue','suspended','paid','parties','reports','accounts','settings'],pay:true}
};
/* هر بارنامه چند «جزء پرداخت» مستقل دارد؛ وضعیت بارنامه فقط از قلم اول (سهم راننده) تبعیت می‌کند. */
const original = [
  {id:'1001001',driver:'علی محمدی',national:'0012345678',company:'حمل و نقل آریا',owner:'شرکت بهار',route:'تهران ← اصفهان',date:'۱۴۰۵/۰۹/۲۲',method:'پایا',items:[
    {title:'پرداخت بارنامه',amount:296925698,status:'ready'},
    {title:'کمیسیون',amount:3074302,status:'ready'},
    {title:'کارمزد',amount:950000,status:'paid'}]},
  {id:'1001002',driver:'رضا احمدی',national:'0023456789',company:'باربری پارس',owner:'شرکت دماوند',route:'بندرعباس ← یزد',date:'۱۴۰۵/۰۹/۲۲',method:'پایا',items:[
    {title:'پرداخت بارنامه',amount:183500000,status:'working'},
    {title:'کمیسیون',amount:2800000,status:'working'},
    {title:'کسورات',amount:4200000,status:'working'}]},
  {id:'1001003',driver:'حسین کریمی',national:'0034567890',company:'حمل و نقل آریا',owner:'شرکت بهار',route:'تهران ← شیراز',date:'۱۴۰۵/۰۹/۲۱',method:'حساب به حساب',items:[
    {title:'پرداخت بارنامه',amount:218500000,status:'queue'},
    {title:'کمیسیون',amount:3100000,status:'ready'},
    {title:'کارمزد',amount:750000,status:'paid'}]},
  {id:'1001004',driver:'مجید رضایی',national:'0045678901',company:'ترابری نوین',owner:'شرکت دماوند',route:'تبریز ← تهران',date:'۱۴۰۵/۰۹/۲۱',method:'پایا',items:[
    {title:'پرداخت بارنامه',amount:158750000,status:'suspended'},
    {title:'کمیسیون',amount:2450000,status:'working'},
    {title:'کسورات',amount:3400000,status:'ready'}]},
  {id:'1001005',driver:'مهدی حسینی',national:'0056789012',company:'باربری پارس',owner:'شرکت بهار',route:'اصفهان ← کرمان',date:'۱۴۰۵/۰۹/۲۰',method:'پایا',items:[
    {title:'پرداخت بارنامه',amount:196000000,status:'paid'},
    {title:'کمیسیون',amount:3200000,status:'ready'},
    {title:'کارمزد',amount:800000,status:'paid'}]},
  {id:'1001006',driver:'سعید نوری',national:'0067890123',company:'باربری البرز',owner:'صنایع گلستان',route:'تهران ← مشهد',date:'۱۴۰۵/۰۹/۲۰',method:'پایا',items:[
    {title:'پرداخت بارنامه',amount:342600000,status:'ready'},
    {title:'کمیسیون',amount:4400000,status:'working'},
    {title:'کارمزد',amount:1100000,status:'ready'},
    {title:'کسورات',amount:5600000,status:'working'}]},
  {id:'1001007',driver:'امیر کاظمی',national:'0078901234',company:'حمل و نقل کویر',owner:'تجارت پارس',route:'شیراز ← تهران',date:'۱۴۰۵/۰۹/۱۹',method:'حساب به حساب',items:[
    {title:'پرداخت بارنامه',amount:127300000,status:'working'},
    {title:'کمیسیون',amount:2150000,status:'ready'},
    {title:'کارمزد',amount:650000,status:'ready'}]},
  {id:'1001008',driver:'حمید مرادی',national:'0089012345',company:'حمل و نقل آریا',owner:'شرکت الوند',route:'اصفهان ← تهران',date:'۱۴۰۵/۰۹/۱۹',method:'پایا',items:[
    {title:'پرداخت بارنامه',amount:271800000,status:'ready'},
    {title:'کمیسیون',amount:3750000,status:'ready'},
    {title:'پیش‌کرایه',amount:42000000,status:'paid'},
    {title:'کارمزد',amount:950000,status:'working'}]},
  {id:'1001009',driver:'یاسر عباسی',national:'0090123456',company:'باربری پارس',owner:'صنایع گلستان',route:'کرمان ← بندرعباس',date:'۱۴۰۵/۰۹/۱۸',method:'پایا',items:[
    {title:'پرداخت بارنامه',amount:165400000,status:'paid'},
    {title:'کمیسیون',amount:2600000,status:'paid'},
    {title:'کارمزد',amount:700000,status:'paid'}]},
  {id:'1001010',driver:'نوید قاسمی',national:'0101234567',company:'ترابری نوین',owner:'تجارت پارس',route:'تبریز ← اصفهان',date:'۱۴۰۵/۰۹/۱۸',method:'حساب به حساب',items:[
    {title:'پرداخت بارنامه',amount:205900000,status:'queue'},
    {title:'کمیسیون',amount:3000000,status:'working'},
    {title:'کسورات',amount:4800000,status:'ready'}]},
  {id:'1001011',driver:'فرهاد صادقی',national:'0112345678',company:'باربری البرز',owner:'شرکت بهار',route:'یزد ← تهران',date:'۱۴۰۵/۰۹/۱۷',method:'پایا',items:[
    {title:'پرداخت بارنامه',amount:88500000,status:'ready'},
    {title:'کمیسیون',amount:1750000,status:'working'},
    {title:'کارمزد',amount:500000,status:'ready'}]},
  {id:'1001012',driver:'بهنام رستمی',national:'0123456789',company:'حمل و نقل کویر',owner:'شرکت دماوند',route:'تهران ← بندرعباس',date:'۱۴۰۵/۰۹/۱۷',method:'پایا',items:[
    {title:'پرداخت بارنامه',amount:310250000,status:'working'},
    {title:'کمیسیون',amount:4900000,status:'working'},
    {title:'کارمزد',amount:1250000,status:'working'},
    {title:'کسورات',amount:6900000,status:'ready'}]},
  {id:'1001013',driver:'کاوه شریفی',national:'0134567890',company:'حمل و نقل آریا',owner:'شرکت الوند',route:'مشهد ← تبریز',date:'۱۴۰۵/۰۹/۱۶',method:'حساب به حساب',items:[
    {title:'پرداخت بارنامه',amount:149600000,status:'suspended'},
    {title:'کمیسیون',amount:2300000,status:'ready'},
    {title:'کارمزد',amount:600000,status:'working'}]},
  {id:'1001014',driver:'پوریا اکبری',national:'0145678901',company:'باربری پارس',owner:'صنایع گلستان',route:'کرمان ← شیراز',date:'۱۴۰۵/۰۹/۱۶',method:'پایا',items:[
    {title:'پرداخت بارنامه',amount:233700000,status:'paid'},
    {title:'کمیسیون',amount:3550000,status:'ready'},
    {title:'کارمزد',amount:900000,status:'ready'},
    {title:'کسورات',amount:410000,status:'paid'}]},
  {id:'1001015',driver:'ایمان یوسفی',national:'0156789012',company:'ترابری نوین',owner:'شرکت بهار',route:'قم ← تهران',date:'۱۴۰۵/۰۹/۱۵',method:'پایا',items:[
    {title:'پرداخت بارنامه',amount:178200000,status:'ready'},
    {title:'کمیسیون',amount:2950000,status:'ready'},
    {title:'کارمزد',amount:750000,status:'ready'}]},
  {id:'1001016',driver:'آرش زمانی',national:'0167890123',company:'باربری البرز',owner:'تجارت پارس',route:'اهواز ← اصفهان',date:'۱۴۰۵/۰۹/۱۵',method:'حساب به حساب',items:[
    {title:'پرداخت بارنامه',amount:264300000,status:'working'},
    {title:'کمیسیون',amount:4050000,status:'working'},
    {title:'کسورات',amount:5200000,status:'working'}]}
];
const settlementExample={...original[0],id:'1001099',shortageRule:{allowed:400,rate:10000},driver:'راننده نمونه',national:'0000000000',owner:'صاحب کالای نمونه',company:'باربری نمونه',weight:28700,gross:300000600,base:19838076,rate:10453,deductions:[],items:[]};
const commissionRules=[
  {owner:settlementExample.owner,company:settlementExample.company,contract:'قرارداد نمونه دو سهم',shares:[{beneficiary:'باربری نمونه',percent:15.5},{beneficiary:'صبابار',percent:4}]},
  {owner:settlementExample.owner,company:'باربری دوم نمونه',contract:'قرارداد نمونه تک‌سهم',shares:[{beneficiary:'صبابار',percent:4}]}
];
function calculateSettlement(record, deductions=record.deductions||[]){
  const rules=commissionRules.filter(rule=>rule.owner===record.owner&&rule.company===record.company&&(!rule.goods||rule.goods===record.goods));
  const rule=rules.length===1?rules[0]:{contract:record.settlementBasis||'بدون قرارداد پیش‌فرض',shares:[]};
  const commissions=record.items.filter(item=>item.title==='کمیسیون');
  if(!record.items.length)commissions.push(...rule.shares.map(share=>({...share,title:'کمیسیون',amount:Math.round(record.base*share.percent/100),status:'working'})));
  const legacyDeductions=record.items.filter(item=>item.title==='کسورات');
  const sum=items=>items.reduce((total,item)=>total+item.amount,0);
  const gross=record.gross??(record.items[0].amount+sum(commissions)+sum(legacyDeductions)+sum(record.deductions||[]));
  const net=gross-sum(commissions)-sum(legacyDeductions)-sum(deductions)-sum(record.items.filter(item=>item.kind==='small'))-(record.methodFee||0);
  return {rule,commissions,legacyDeductions,gross,net};
}
function commissionAmount(record,mode,value){
  if(!Number.isFinite(value)||value<=0)return null;
  if(mode==='percent'){
    if(value>100)return null;
    value=Math.round((record.base??calculateSettlement(record).gross)*value/100);
  }
  return Number.isSafeInteger(value)&&value>0?value:null;
}
const exampleCalculation=calculateSettlement(settlementExample);
const settlementExamples=[settlementExample,{...settlementExample,id:'1001098',company:'باربری دوم نمونه',deductions:[]}];
for(const example of settlementExamples){
  const calculation=calculateSettlement(example);
  example.items=[{title:'پرداخت بارنامه',amount:calculation.net,status:'working'},...calculation.commissions];
}
original.push(...settlementExamples);
function completeArashDemo(record){
  if(record?.id!=='1001016'||record.deductions)return;
  const commission=record.items.find(item=>item.title==='کمیسیون');
  const deduction=record.items.find(item=>item.title==='کسورات');
  if(!commission||!deduction)return;
  record.settlementBasis='مبنای مالی آزمایشی';
  record.base=27000000;
  record.rate=10400;
  record.weight=33400;
  record.gross=record.items[0].amount+commission.amount+deduction.amount;
  record.deductions=[{weight:500,rate:record.rate,amount:deduction.amount}];
  commission.percent=commission.amount/record.base*100;
  commission.beneficiary='صبابار';
  if(record.items[0].status==='working'&&commission.status==='ready'&&!commission.source)commission.status='working';
  if(deduction.status==='working')record.items=record.items.filter(item=>item!==deduction);
}
original.forEach(completeArashDemo);
let records = JSON.parse(localStorage.getItem('saba-workspace-v3') || 'null') || structuredClone(original);
records.forEach(completeArashDemo);
for(const example of settlementExamples)if(!records.some(record=>record.id===example.id))records.push(structuredClone(example));
for(const record of records){
  const working=record.items[0].status==='working';
  for(const item of record.items){
    if(working&&['ready','queue'].includes(item.status))item.status='working';
  }
}
let role='admin', page='dashboard', current=null, filters={}, selected=new Set(), party='پرداخت کنندگان', report=null;
const content=document.querySelector('#content'), overlay=document.querySelector('#overlay'), modal=document.querySelector('#modal-content');
const safe=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const number=value=>new Intl.NumberFormat('fa-IR').format(value);
const stage=record=>record.items[0].status;
const canPrepare=record=>Boolean(record&&role!=='finance'&&stage(record)==='working');
const canRoute= (record,item)=>Boolean(item&&(canPrepare(record)&&item.status==='working'||roles[role].pay&&stage(record)!=='working'&&item.status==='ready'));
const readyForPayment=(record,item)=>isPayable(item)&&stage(record)!=='working'&&item.status==='ready';
const save=()=>localStorage.setItem('saba-workspace-v3',JSON.stringify(records));
const paymentMethods=['پایا','حساب به حساب'];
const demoDestinations=JSON.parse(localStorage.getItem('saba-demo-destinations')||'null')||{
  'driver:0000000000':[
    {method:'پایا',account:'IR000000000000000000000001',used:true},
    {method:'پایا',account:'IR000000000000000000000002'},
    {method:'حساب به حساب',account:'100001',used:true}
  ]
};
for(const [national,seed] of [['0000000000',100],['0012345678',200],['0023456789',300],['0034567890',400],['0167890123',500]]){
  const accounts=demoDestinations[`driver:${national}`]??=[];
  for(const [offset,method] of [[1,'پایا'],[2,'پایا'],[3,'حساب به حساب']]){
    const account=method==='پایا'?'IR'+String(seed+offset).padStart(24,'0'):String(100000+seed+offset);
    if(!accounts.some(entry=>entry.method===method&&entry.account===account)&&accounts.filter(entry=>entry.method===method).length<(method==='پایا'?2:1))accounts.push({method,account,used:offset===1});
  }
}
function isPayable(item){return item.title!=='کسورات'&&item.title!=='کسری بار'}
function recipientName(record,item){return item.recipient?.name||item.beneficiary||record.driver}
function destinationKey(record,item){
  if(item.recipient?.kind==='small-driver'||item.recipient?.kind==='small-person')return `driver:${item.recipient.national}`;
  if(item.recipient?.kind==='small-owner')return `party:${item.recipient.name}`;
  if(item.recipient?.kind==='second'&&item.recipient.national)return `driver:${item.recipient.national}`;
  if(item.recipient)return `recipient:${record.id}:${item.recipient.kind}:${item.recipient.national||item.recipient.name}`;
  return item.beneficiary?`party:${item.beneficiary}`:`driver:${record.national||record.id}`;
}
function destinationOptions(record,item,method){
  const key=destinationKey(record,item);
  const options=new Map((demoDestinations[key]||[]).filter(account=>account.method===method).map(account=>[account.account,account]));
  for(const waybill of records){
    for(const payment of waybill.items){
      const destination=payment.destination;
      if(destination?.method!==method||destinationKey(waybill,payment)!==key)continue;
      const existing=options.get(destination.account);
      options.set(destination.account,{...destination,used:existing?.used||payment.status==='paid'});
    }
  }
  return [...options.values()];
}
const demoPayers={
  saba:{name:'شرکت صبابار (نمونه)',accounts:[{id:'default',label:'حساب عملیاتی • ۱۰۰۱',preferred:true,methods:paymentMethods},{id:'alternate',label:'حساب دوم • ۱۰۰۲',methods:['پایا']}]},
  transport:{name:'شرکت حمل نمونه',accounts:[{id:'default',label:'حساب عملیاتی • ۲۰۰۱',preferred:true,methods:paymentMethods}]}
};
function payerFor(record){return demoPayers[record.payerId||(record.id==='1001098'?'transport':'saba')]}
function payerAccounts(record,method){
  const payer=payerFor(record);
  return payer.accounts.filter(account=>!method||account.methods.includes(method)).map(account=>({...account,payer:payer.name}));
}
function paymentSource(record,item){
  const accounts=payerAccounts(record,item.destination?.method);
  return item.source?accounts.find(account=>account.id===item.source.id):accounts.find(account=>account.preferred);
}
const permitted=key=>roles[role].pages.includes(key);
const heading=(title,desc)=>`<div class="page-head"><div><div class="eyebrow">ترنسپورت صبابار</div><h1>${title}</h1><p>${desc}</p></div></div>`;
const badge=(key,item=false)=>`<span class="badge ${safe(key)}">${safe(item?itemNames[key]:stageNames[key]||itemNames[key])}</span>`;
function showModal(title,body,footer=''){
  const box=modal.closest('.modal');
  if(box)box.classList.remove('case-modal','wide-modal','print-modal','settlement-editor');
  modal.innerHTML=`<div class="modal-head"><h2 id="modal-title">${safe(title)}</h2><button class="close" data-action="close" aria-label="بستن">✕</button></div><div class="modal-body">${body}</div>${footer?`<div class="modal-foot">${footer}</div>`:''}`;
  overlay.classList.remove('hidden');
  modal.querySelector('.close')?.focus();
}
function navigation(){
  const menu=[['dashboard','▦','نمای کلی'],['search','⌕','جستجو بارنامه'],['rahdari','▤','بارنامه های راهداری'],...stages.map(([key,name])=>[key,'',name]),['parties','♙','ذی نفعان'],['accounts','▣','حساب ها'],['contracts','▧','قراردادها'],['reports','◴','گزارشات'],['settings','⚙','تنظیمات پرداخت']];
  const nav=document.querySelector('nav[aria-label="منوی اصلی"]');
  nav.innerHTML=menu.filter(([key])=>permitted(key)).map(([key,icon,name])=>`${key==='working'?'<div class="nav-group-label">بارنامه</div>':''}<button class="nav ${stages.some(([id])=>id===key)?'subnav':''} ${page===key?'active':''}" data-go="${key}"><span>${icon}</span>${name}</button>`).join('');
  document.querySelector('nav[aria-label="مدیریت"]').innerHTML='';
  document.querySelector('.profile').innerHTML=`<span class="avatar">ن</span><div><label for="role-select">نقش نمایشی</label><select id="role-select">${Object.entries(roles).map(([key,value])=>`<option value="${key}" ${role===key?'selected':''}>${value.label}</option>`).join('')}</select></div>`;
  document.querySelector('#crumb').textContent=menu.find(([key])=>key===page)?.[2]||'نمای کلی';
  const count=document.querySelector('#nav-count');
  if(count)count.textContent=number(records.length);
}
function table(list){
  return `<div class="table-wrap workflow-table-wrap"><table class="workflow-table"><thead><tr><th></th><th>شماره بارنامه</th><th>کد ملی راننده اول</th><th>نام راننده اول</th><th>باربری</th><th>صاحب کالا</th><th>تاریخ صدور</th><th>مبلغ سهم اصلی</th><th>وضعیت بارنامه</th><th>اقدام</th></tr></thead><tbody>${list.length?list.map(record=>{
    const ready=record.items.filter(item=>item.status==='ready').length;
    return `<tr><td>${roles[role].pay?`<input type="checkbox" data-select="${record.id}" aria-label="انتخاب بارنامه ${record.id}" ${selected.has(record.id)?'checked':''}>`:''}</td><td><button class="id-link" data-detail="${record.id}">${record.id}</button><span class="subtext">${record.date}</span></td><td>${safe(record.national)}</td><td>${safe(record.driver)}</td><td>${safe(record.company)}</td><td>${safe(record.owner)}</td><td>${record.date}</td><td><strong class="amount">${number(record.items[0].amount)}</strong><span class="subtext">ریال · ${number(record.items.length)} قلم</span></td><td>${badge(stage(record))}<span class="subtext">${ready?`${number(ready)} قلم آماده`:'بدون قلم آماده'}</span></td><td>${canPrepare(record)?`<details class="ops-menu"><summary aria-label="اقدام‌های بارنامه">•••</summary><div><button class="text-btn" data-detail="${record.id}">اطلاعات بارنامه</button><button class="text-btn" data-settlement="${record.id}">ثبت اطلاعات تسویه</button><button class="text-btn" data-ops-edit="${record.id}">ویرایش بارنامه</button></div></details>`:`<button class="text-btn" data-detail="${record.id}">مشاهده بارنامه</button>`}${!canPrepare(record)&&roles[role].pay?`<button class="mini-action" data-settlement="${record.id}">تسویه</button>`:''}</td></tr>`;
  }).join(''):'<tr><td colspan="10" class="empty">بارنامه‌ای با این شرایط پیدا نشد.</td></tr>'}</tbody></table></div><div class="bottom-row"><span>نمایش ${number(list.length)} بارنامه</span><span>داده ساختگی · مبالغ به ریال</span></div>`;
}
function matches(record){return Object.entries(filters).every(([key,value])=>!value||String(record[key]||'').toLowerCase().includes(String(value).toLowerCase()))}
function waybills(){
  const title=stageNames[page]||({search:'جستجو بارنامه',rahdari:'بارنامه های راهداری'})[page];
  const list=records.filter(record=>permitted(stage(record))&&(!stageNames[page]||stage(record)===page)&&matches(record));
  const fields=[['id','شماره بارنامه'],['national','کد ملی'],['company','باربری'],['owner','صاحب کالا'],...(page==='ready'?[['method','روش پرداخت']]:[])];
  return heading(title,page==='rahdari'?'نمای نمایشی داده‌های راهداری؛ اتصال برقرار نیست':'فهرست بارنامه‌ها و فیلترهای جستجو')+`<div class="panel"><form id="filters" class="filter-grid">${fields.map(([key,label])=>`<label>${label}<input name="${key}" value="${safe(filters[key]||'')}" placeholder="${label}"></label>`).join('')}<div class="filter-actions"><button class="btn primary" type="submit">جستجو</button><button class="btn" type="button" data-action="clear-filters">حذف فیلتر ها</button></div></form><div class="active-filters">${Object.entries(filters).filter(([,value])=>value).map(([key,value])=>`<span>${safe(fields.find(([field])=>field===key)?.[1]||key)}: ${safe(value)}</span>`).join('')}</div>${selected.size&&roles[role].pay?`<div class="selection"><strong>${number(selected.size)} بارنامه انتخاب شد</strong><span class="spacer"></span><button class="btn primary" data-action="bulk">بررسی پرداخت</button><button class="text-btn" data-action="clear-selection">لغو انتخاب</button></div>`:''}${table(list)}</div>`;
}
function dashboard(){return heading('نمای کلی عملیات','دسترسی سریع به مراحل مجاز')+`<div class="stats">${stages.filter(([key])=>permitted(key)).map(([key,name])=>`<button class="stat" data-go="${key}"><div class="stat-top"><span>${name}</span><span class="stat-icon">▤</span></div><strong>${number(records.filter(record=>stage(record)===key).length)}</strong><small>بارنامه در محیط نمایشی</small></button>`).join('')}</div><div class="notice">وضعیت بارنامه بر اساس قلم پرداخت بارنامه است؛ سایر اقلام وضعیت مستقل دارند.</div>`}
const partyTypes=['پرداخت کنندگان','شرکت های باربری','صاحبان بار','صاحبان کالا','رانندگان'];
const reports=['بارنامه های در انتظار عملیات','بارنامه های در انتظار پرداخت','بارنامه های پرداخت شده','ریز پرداخت های خرد','گزارش تخلیه','گزارش رانندگان','گزارش کارت رانندگان','گزارش بارگیری','سرجمع بارنامه ها','گزارش یک سطری بارنامه های آرشیو شده با همه پرداخت ها'];
function parties(){const entries=party==='رانندگان'?records.map(r=>[r.driver,r.national]):party==='شرکت های باربری'?[...new Set(records.map(r=>r.company))].map(x=>[x,'شرکت باربری']):party==='صاحبان کالا'?[...new Set(records.map(r=>r.owner))].map(x=>[x,'صاحب کالا']):[];return heading('ذی نفعان','دسته‌ها و اطلاعات نمونه')+`<div class="panel"><div class="tabs">${partyTypes.map(name=>`<button class="tab ${party===name?'active':''}" data-party="${name}">${name}</button>`).join('')}</div><div class="toolbar"><strong>${party}</strong><span class="toolbar-spacer"></span><input class="plain-input" id="party-filter" placeholder="فیلتر" aria-label="فیلتر ذی نفعان"></div><div id="party-results" class="simple-list">${entries.length?entries.map(([name,extra])=>`<div data-party-row="${safe(name+' '+extra)}"><strong>${safe(name)}</strong><span>${safe(extra)}</span></div>`).join(''):'<div>داده نمونه‌ای در این دسته ثبت نشده است.</div>'}</div></div>`}
const reportSamples=[
  [['شماره بارنامه','راننده','تاریخ صدور','وضعیت'],['۱۰۰۱۰۰۲','رضا احمدی','۱۴۰۵/۰۹/۲۲','در انتظار عملیات']],
  [['شماره بارنامه','قلم','مبلغ (ریال)','وضعیت'],['۱۰۰۱۰۰۱','پرداخت بارنامه','۲۹۶٬۹۲۵٬۶۹۸','آماده پرداخت']],
  [['شماره بارنامه','قلم','مبلغ (ریال)','مرجع تراکنش'],['۱۰۰۱۰۰۵','پرداخت بارنامه','۱۹۶٬۰۰۰٬۰۰۰','نمونه ۰۰۱']],
  [['شماره بارنامه','عنوان','دریافت‌کننده','مبلغ (ریال)'],['۱۰۰۱۰۰۲','پیش‌کرایه','رضا احمدی','۱٬۲۰۰٬۰۰۰']],
  [['شماره بارنامه','تاریخ تخلیه','وزن تخلیه (کیلوگرم)'],['۱۰۰۱۰۰۲','۱۴۰۵/۰۹/۲۳','۲۳٬۴۰۰']],
  [['راننده','شماره هوشمند','تعداد سفر'],['رضا احمدی','۰۰۰۱۰۰۲','۱۲']],
  [['راننده','مرجع کارت','وضعیت تاریخی'],['رضا احمدی','•••• ۰۰۰۲','غیرفعال']],
  [['شماره بارنامه','مسیر','وزن بار (کیلوگرم)'],['۱۰۰۱۰۰۲','بندرعباس ← یزد','۲۳٬۵۰۰']],
  [['باربری','تعداد بارنامه','جمع کرایه (ریال)'],['باربری پارس','۱۲','۲٬۳۴۰٬۰۰۰٬۰۰۰']],
  [['شماره بارنامه','سهم راننده (ریال)','کمیسیون (ریال)','کارمزد (ریال)'],['۱۰۰۱۰۰۵','۱۹۶٬۰۰۰٬۰۰۰','۳٬۲۰۰٬۰۰۰','۸۰۰٬۰۰۰']]
];
function reporting(){return heading('گزارشات','انتخاب گزارش و مشاهده نمونه خروجی')+`<div class="panel report-layout"><div class="report-menu">${reports.map((name,index)=>`<button class="${report===index?'active':''}" data-report="${index}">${name} ←</button>`).join('')}</div><div class="report-detail">${report===null?'<h2>یک گزارش انتخاب کنید</h2><p>نوع گزارش را از فهرست انتخاب کنید.</p>':`<h2>${reports[report]}</h2><p>در دمو، خروجی با داده ساختگی نمایش داده می‌شود و بازه تاریخ روی نمونه اعمال نمی‌شود.</p><div class="filter-grid"><label>از تاریخ<input placeholder="مثال: ۱۴۰۵/۰۱/۰۱"></label><label>تا تاریخ<input placeholder="مثال: ۱۴۰۵/۰۹/۳۰"></label></div><button type="button" class="btn" data-action="report-preview">دریافت گزارش</button><div id="report-preview" aria-live="polite"></div>`}</div></div>`}
function showReportPreview(){
  const [columns,...rows]=reportSamples[report];
  content.querySelector('#report-preview').innerHTML=`<div style="overflow-x:auto"><table class="mini-table"><caption>نمونه خروجی · ${reports[report]}</caption><thead><tr>${columns.map(label=>`<th scope="col">${safe(label)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(value=>`<td>${safe(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function contracts(){return heading('قراردادها','قواعد نمونه · تطبیق صاحب کالا، باربری و کالا')+`<div class="panel simple-list">${commissionRules.map(rule=>`<div><strong>${safe(rule.contract)}</strong><span>${safe(rule.owner)} · ${safe(rule.company)} · ${safe(rule.goods||'کالای نمونه')}</span><span>مبنای محاسبه: کرایه پایه · ${rule.shares.map(share=>`${safe(share.beneficiary)} ${number(share.percent)}٪`).join(' / ')}</span></div>`).join('')}</div>`}
function render(){navigation();if(page==='dashboard')content.innerHTML=dashboard();else if(['search','rahdari',...stages.map(([key])=>key)].includes(page))content.innerHTML=waybills();else if(page==='parties')content.innerHTML=parties();else if(page==='reports')content.innerHTML=reporting();else if(page==='contracts')content.innerHTML=contracts();else content.innerHTML=heading(page==='accounts'?'حساب ها':'تنظیمات پرداخت','این بخش هنوز به داده واقعی متصل نیست')+`<div class="panel simple-list"><div>${page==='accounts'?'صبا کارت و شبا':'عنوان‌ها، روش‌های پرداخت و حساب‌های مبدأ'}</div></div>`}
function detail(id){const record=records.find(r=>r.id===id);if(!record||!permitted(stage(record)))return;current=id;showModal(`پرونده بارنامه ${id}`,`<div class="detail-grid"><div><span>راننده اول</span><strong>${safe(record.driver)}</strong></div><div><span>باربری</span><strong>${safe(record.company)}</strong></div><div><span>صاحب کالا</span><strong>${safe(record.owner)}</strong></div><div><span>مسیر</span><strong>${safe(record.route)}</strong></div><div><span>وضعیت بارنامه</span>${badge(stage(record))}</div></div>`)}
function preview(ids){if(!roles[role].pay)return;const items=records.filter(r=>ids.includes(r.id)).flatMap(r=>r.items.filter(i=>i.status==='ready').map(i=>({id:r.id,...i})));showModal('بررسی پرداخت',`<p class="callout">این عملیات فقط وضعیت داده ساختگی را تغییر می‌دهد و به بانک متصل نیست.</p><table class="mini-table"><thead><tr><th>بارنامه</th><th>قلم</th><th>مبلغ</th></tr></thead><tbody>${items.map(i=>`<tr><td>${i.id}</td><td>${i.title}</td><td>${number(i.amount)} ریال</td></tr>`).join('')}</tbody></table>`)}
document.addEventListener('click',event=>{const button=event.target.closest('button');if(!button)return;
  if(button.dataset.go&&permitted(button.dataset.go)){page=button.dataset.go;filters={};selected.clear();render()}
  if(button.dataset.detail)detail(button.dataset.detail);
  if(button.dataset.party){party=button.dataset.party;render()}
  if(button.dataset.report!==undefined){report=Number(button.dataset.report);render()}
  const action=button.dataset.action;
  if(action==='report-preview'&&page==='reports'&&permitted('reports'))showReportPreview();
  if(action==='close')overlay.classList.add('hidden');
  if(action==='clear-filters'){filters={};render()}
  if(action==='clear-selection'){selected.clear();render()}
  if(action==='bulk')preview([...selected]);
});
document.addEventListener('submit',event=>{if(!event.target.matches('form#filters'))return;event.preventDefault();filters=Object.fromEntries(new FormData(event.target));render()});
document.addEventListener('change',event=>{if(event.target.id==='role-select'){role=event.target.value;page='dashboard';filters={};selected.clear();overlay.classList.add('hidden');render()}if(event.target.dataset.select){event.target.checked?selected.add(event.target.dataset.select):selected.delete(event.target.dataset.select);render()}});
document.addEventListener('input',event=>{if(event.target.id==='party-filter'){document.querySelectorAll('[data-party-row]').forEach(row=>row.hidden=!row.dataset.partyRow.includes(event.target.value))}});
document.addEventListener('keydown',event=>{if(event.key==='Escape')overlay.classList.add('hidden')});
document.querySelector('#help').addEventListener('click',()=>showModal('راهنمای محیط نمایشی','<p>نقش‌ها، فیلترها و داده‌ها فقط برای بررسی طراحی هستند. دسترسی واقعی باید در سرور کنترل شود.</p>'));
render();
