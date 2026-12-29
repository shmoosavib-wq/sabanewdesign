roles.admin.pages.push('access');
let detailTab='overview', accessRole='operations', paymentTab='items', paymentFilter='all', paymentKind='all', paymentQuery='', paymentSelection=new Set(), invoiceSelection=new Set(), reviewKind='all', logFilter='all';

/* ---------- shared helpers ---------- */
function toast(message){
  const node=document.querySelector('#toast');
  if(!node)return;
  node.textContent=message;
  node.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer=setTimeout(()=>node.classList.remove('show'),2800);
}
const componentMetaData={
  'پرداخت بارنامه':{slug:'driver',icon:'⛟',hint:'سهم خالص راننده',color:'#12a67f'},
  'کمیسیون':{slug:'commission',icon:'٪',hint:'کمیسیون صبابار',color:'#d3a044'},
  'کارمزد':{slug:'fee',icon:'⇄',hint:'کارمزد انتقال بانکی',color:'#6c8cc7'},
  'کسورات':{slug:'deduction',icon:'−',hint:'کسورات، عوارض و جرایم',color:'#c76f6f'},
  'پیش‌کرایه':{slug:'prepaid',icon:'↤',hint:'پرداخت پیش از تسویه',color:'#9873bd'},
  'سهم باربری':{slug:'company',icon:'▧',hint:'سهم شرکت باربری',color:'#45a3a0'}
};
function componentMeta(title){return componentMetaData[title]||{slug:'other',icon:'◈',hint:'جزء پرداخت مستقل',color:'#8b9a9e'}}
function componentIcon(title){const meta=componentMeta(title);return `<span class="component-icon ${meta.slug}" aria-hidden="true">${meta.icon}</span>`}
function shareGroups(record){
  const groups=[];
  record.items.forEach(item=>{
    const found=groups.find(group=>group.title===item.title);
    if(found){found.amount+=item.amount;found.count+=1}else groups.push({title:item.title,amount:item.amount,count:1});
  });
  return groups;
}
function shareVisual(record,compact=false){
  const groups=shareGroups(record);
  const total=groups.reduce((sum,group)=>sum+group.amount,0)||1;
  const driverPct=Math.round(record.items[0].amount/total*100);
  return `<div class="share-card ${compact?'compact':''}">
    <div class="share-top">
      <div><span>ترکیب سهم‌های صورت‌حساب</span><strong>${number(total)} <small>ریال</small></strong></div>
      <span class="share-driver-badge">سهم راننده ${number(driverPct)}٪</span>
    </div>
    <div class="share-bar" role="img" aria-label="نمودار سهم اجزای پرداخت">${groups.map(group=>{const meta=componentMeta(group.title);return `<i style="width:${Math.max(2,group.amount/total*100)}%;background:${meta.color}" title="${safe(group.title)}: ${number(group.amount)} ریال"></i>`}).join('')}</div>
    <div class="share-legend">${groups.map(group=>{const meta=componentMeta(group.title);const pct=Number((group.amount/total*100).toFixed(1));return `<div><i style="background:${meta.color}"></i><span>${safe(group.title)}</span><small>${number(pct)}٪</small><strong>${number(group.amount)}</strong></div>`}).join('')}</div>
    <div class="share-foot"><span>مبنا: جمع اجزای همین صورت‌حساب</span><span>${number(record.items.length)} قلم مستقل</span></div>
  </div>`;
}

/* ---------- navigation ---------- */
const oldNavigation=navigation, oldRender=render;
navigation=function(){
  oldNavigation();
  const nav=document.querySelector('nav[aria-label="منوی اصلی"]');
  const management=document.querySelector('nav[aria-label="مدیریت"]');
  const managementKeys=['parties','accounts','contracts','reports','settings'];
  managementKeys.forEach(key=>{const node=nav.querySelector(`[data-go="${key}"]`);if(node)management.append(node)});
  if(permitted('payments'))management.insertAdjacentHTML('afterbegin',`<button class="nav ${page==='payments'?'active':''}" data-go="payments"><span>◫</span> پرداخت‌ها و پیگیری</button>`);
  if(permitted('access'))management.insertAdjacentHTML('beforeend',`<button class="nav ${page==='access'?'active':''}" data-go="access"><span>♧</span> مدیریت دسترسی</button>`);
  if(page==='payments'||page==='access')document.querySelector('#crumb').textContent=page==='access'?'مدیریت دسترسی':'پرداخت‌ها و پیگیری';
};

/* ---------- dashboard (management layer replaces this one) ---------- */
dashboard=function(){
  const visible=stages.filter(([key])=>permitted(key));
  const pending=records.filter(r=>stage(r)==='working').length;
  const ready=records.filter(r=>stage(r)==='ready').length;
  const queue=records.filter(r=>stage(r)==='queue').length;
  return `<div class="dashboard-welcome"><div><div class="eyebrow">میز کار ترنسپورت <span class="live-dot"></span> داده آزمایشی</div><h1>نمای کلی عملیات</h1><p>از اینجا کارهای روز، وضعیت بارنامه‌ها و پرداخت‌ها را دنبال کنید.</p></div><div class="date-pill">◷ &nbsp; ۲۳ آذر ۱۴۰۵</div></div>
  <div class="overview-metrics">${visible.map(([key,name],index)=>`<button class="metric" data-go="${key}"><span>${name}</span><strong>${number(records.filter(record=>stage(record)===key).length)}</strong><small>مشاهده فهرست <b>↖</b></small><i class="metric-mark mark-${index}"></i></button>`).join('')}</div>
  <div class="home-grid"><section class="surface home-main"><div class="section-bar"><div><span class="section-kicker">جریان عملیات</span><h2>وضعیت بارنامه‌ها</h2></div><span class="muted-label">بر اساس پرداخت اصلی راننده</span></div><div class="flow-line">${visible.map(([key,name])=>`<button data-go="${key}"><span class="flow-number">${number(records.filter(r=>stage(r)===key).length)}</span><strong>${name}</strong><small>مشاهده بارنامه‌ها ←</small></button>`).join('')}</div><div class="section-bar recent-head"><div><span class="section-kicker">آخرین فعالیت</span><h2>بارنامه‌های اخیر</h2></div>${permitted('search')?'<button class="text-btn" data-go="search">مشاهده همه ←</button>':''}</div>${table(records.filter(r=>permitted(stage(r))).slice(0,4))}</section>
  <aside class="home-side"><section class="surface attention"><div class="section-bar"><div><span class="section-kicker">اولویت امروز</span><h2>نیازمند اقدام</h2></div><span class="attention-icon">✳</span></div>${permitted('working')?`<button data-go="working"><span class="task-icon">↗</span><span><strong>تکمیل عملیات</strong><small>${number(pending)} بارنامه در انتظار بررسی</small></span><b>←</b></button>`:''}${permitted('ready')?`<button data-go="ready"><span class="task-icon">◫</span><span><strong>بررسی پرداخت</strong><small>${number(ready)} بارنامه آماده پرداخت</small></span><b>←</b></button>`:''}${permitted('queue')?`<button data-go="queue"><span class="task-icon">◷</span><span><strong>پیگیری صف پرداخت</strong><small>${number(queue)} بارنامه در صف پرداخت</small></span><b>←</b></button>`:''}</section><div class="principle"><span>✦</span><strong>یک پرونده، چند پرداخت</strong><p>سهم راننده، کمیسیون و کارمزد اجزای مستقل دارند و جداگانه به پرداخت می‌رسند.</p></div></aside></div>`;
};

/* ---------- access ---------- */
function accessPage(){
  const permissionRows=[['در انتظار عملیات','مشاهده و انجام عملیات',true,false],['آماده پرداخت','مشاهده صف پرداخت',false,true],['تأیید پرداخت','ارسال اقلام انتخابی',false,true],['صف پرداخت و بایگانی','مشاهده و پیگیری',false,true],['ذی نفعان','مشاهده اطلاعات مشترک',true,true],['گزارشات','مشاهده و دریافت',false,true],['مدیریت دسترسی','تعریف نقش و محدوده',false,false]];
  return heading('مدیریت دسترسی','مدیریت مجوزها بر اساس نقش، عملیات و محدوده شرکت')+`<div class="surface access-layout"><aside class="role-list"><div class="section-kicker">نقش‌های نمونه</div>${Object.entries(roles).map(([key,value])=>`<button class="${accessRole===key?'active':''}" data-access-role="${key}"><strong>${value.label}</strong><small>${key==='admin'?'دسترسی مدیریتی':key==='finance'?'صف و تأیید پرداخت':'عملیات بارنامه'}</small></button>`).join('')}</aside><div class="access-main"><div class="section-bar"><div><span class="section-kicker">ماتریس دسترسی پیشنهادی</span><h2>${roles[accessRole].label}</h2><p>محدوده داده و مجوز هر اقدام جداگانه تعریف می‌شود.</p></div><span class="demo-tag">فقط نمایشی</span></div><div class="scope-line"><div><span>محدوده شرکت</span><strong>شرکت‌های مجاز کاربر</strong></div><div><span>انتساب کاربران</span><strong>نیازمند اتصال به هویت</strong></div></div><table><thead><tr><th>بخش</th><th>دسترسی</th><th>وضعیت نمونه</th></tr></thead><tbody>${permissionRows.map(([name,action,operation,finance])=>{const enabled=accessRole==='admin'||(accessRole==='operations'?operation:finance);return `<tr><td><strong>${name}</strong></td><td>${action}</td><td><span class="permission ${enabled?'enabled':''}">${enabled?'● مجاز':'○ غیرمجاز'}</span></td></tr>`}).join('')}</tbody></table><div class="access-note">این ماتریس قابل ویرایش و امنیت واقعی نیست؛ ثبت نقش، محدوده شرکت، تأیید تغییر و اعمال مجوز در سرور باید طراحی و پیاده‌سازی شود.</div></div></div>`;
}

/* ---------- payment workbench ---------- */
const paymentStatusOptions=[['all','همه اقلام'],['ready','آماده پرداخت'],['working','در انتظار عملیات'],['queue','در صف پرداخت'],['paid','پرداخت‌شده'],['suspended','معلق']];
function allPaymentItems(){
  return records.flatMap(record=>record.items.map((item,index)=>({record,index,key:`${record.id}:${index}`,...item}))).filter(entry=>isPayable(entry)&&(permitted(stage(entry.record))||(roles[role].pay&&(readyForPayment(entry.record,entry)||['queue','unknown','paid'].includes(entry.status)))));
}
function filteredPaymentItems(){
  return allPaymentItems().filter(entry=>{
    if(paymentFilter!=='all'&&entry.status!==paymentFilter)return false;
    if(paymentKind!=='all'&&entry.title!==paymentKind)return false;
    if(paymentQuery){
      const hay=`${entry.record.id} ${entry.record.driver} ${entry.record.owner} ${entry.title}`;
      if(!hay.includes(paymentQuery))return false;
    }
    return true;
  });
}
function selectedPaymentEntries(){return allPaymentItems().filter(entry=>paymentSelection.has(entry.key))}
const readySelection=new Set(), readyExpanded=new Set();
let readyCompany='';
function readyEntries(keys){
  return allPaymentItems().filter(entry=>keys.includes(entry.key)&&readyForPayment(entry.record,entry));
}
function confirmReadyPayment(keys){
  if(!roles[role].pay||!keys.length)return 0;
  const entries=readyEntries(keys);
  if(entries.length!==keys.length||new Set(entries.map(entry=>entry.record.company)).size!==1||new Set(entries.map(entry=>payerFor(entry.record).name)).size!==1)return 0;
  entries.forEach(entry=>{
    entry.record.items[entry.index].status='queue';
    recordLogs(entry.record).unshift({type:'pay',title:`«${entry.title}» · تأیید پرداخت`,detail:`${number(entry.amount)} ریال · پرداخت آزمایشی`,time:'همین حالا',actor:roles[role].label,amount:entry.amount});
    readySelection.delete(entry.key);
  });
  save();
  return entries.length;
}
const readyColumns=[
  ['driver','نام راننده',true,record=>record.driver],
  ['national','کد ملی راننده',false,record=>record.national],
  ['company','باربری',true,record=>record.company],
  ['owner','صاحب کالا',true,record=>record.owner],
  ['date','تاریخ صدور',true,record=>record.date],
  ['serial','سریال بارنامه',false,record=>record.serial],
  ['weight','وزن بار (کیلوگرم)',false,record=>record.weight==null?null:number(record.weight)],
  ['gross','قیمت کل بار (ریال)',false,record=>number(calculateSettlement(record).gross)],
  ['amount','مبلغ آماده پرداخت (ریال)',true,(_,items)=>number(items.reduce((sum,item)=>sum+item.amount,0))],
  ['payer','شرکت پرداخت‌کننده',false,record=>payerFor(record).name],
  ['source','حساب مبدأ',false,(_,items)=>[...new Set(items.map(item=>item.source?.label).filter(Boolean))].join('، ')],
  ['method','روش پرداخت',false,(_,items)=>[...new Set(items.map(item=>item.destination?.method).filter(Boolean))].join('، ')],
  ['status','وضعیت بارنامه',false,record=>stageNames[stage(record)]]
];
let readyColumnKeys=new Set(readyColumns.filter(([, , visible])=>visible).map(([key])=>key));
try{
  const storedColumns=JSON.parse(localStorage.getItem('transport-ready-columns'));
  if(Array.isArray(storedColumns))readyColumnKeys=new Set(storedColumns);
}catch{}
const readyIconPaths={
  approve:'M5 12l4 4L19 6',
  edit:'M12 20h8M5 16l-1 4 4-1L20 7l-3-3L5 16zm10-10 3 3',
  back:'M9 6l-5 5 5 5m-5-5h10a5 5 0 0 1 5 5v2',
  settings:'M10 3h4l.7 2.5 1.8 1 2.5-.7 2 3.5-1.8 1.8v2l1.8 1.8-2 3.5-2.5-.7-1.8 1L14 21h-4l-.7-2.5-1.8-1-2.5.7-2-3.5L4.8 13v-2L3 9.2l2-3.5 2.5.7 1.8-1L10 3z M15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0z'
};
const readyIcon=name=>`<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${readyIconPaths[name]}"/></svg>`;
const readyAction=(icon,label,attribute,enabled)=>`<span class="ready-icon-tip" title="${label}"><button class="btn ready-icon-button ${icon==='approve'?'primary':''}" ${attribute} aria-label="${label}" ${enabled?'':'disabled'}>${readyIcon(icon)}</button></span>`;
function readyGrid(list){
  if(!roles[role].pay)return '';
  const companies=[...new Set(list.map(record=>payerFor(record).name))];
  const visible=list.filter(record=>!companies.includes(readyCompany)||payerFor(record).name===readyCompany);
  const entries=visible.flatMap(record=>record.items.flatMap((item,index)=>readyForPayment(record,item)?[{...item,key:`${record.id}:${index}`}]:[]));
  const chosen=entries.filter(entry=>readySelection.has(entry.key));
  const columns=readyColumns.filter(([key])=>readyColumnKeys.has(key));
  return `<div class="ready-work"><div class="ready-controls">
    <label>شرکت پرداخت‌کننده <select id="ready-company"><option value="">همه شرکت‌ها</option>${companies.map(name=>`<option ${name===readyCompany?'selected':''}>${safe(name)}</option>`).join('')}</select></label>
    <div class="ready-actions"><span aria-live="polite">${number(chosen.length)} قلم · ${number(chosen.reduce((sum,item)=>sum+item.amount,0))} ریال</span>${readyAction('approve','تأیید پرداخت اقلام انتخابی','data-ready-review',chosen.length)}${readyAction('edit','تغییر مبدأ و روش پرداخت اقلام انتخابی','data-ready-edit',chosen.length)}${readyAction('back','بازگشت بارنامه‌های انتخابی به عملیات','data-ready-return-group',chosen.length)}</div>
    <details class="ready-columns"><summary class="btn ready-icon-button" aria-label="تنظیم ستون‌ها" title="تنظیم ستون‌ها">${readyIcon('settings')}</summary><div>${readyColumns.map(([key,label])=>`<label><input type="checkbox" data-ready-column="${key}" ${readyColumnKeys.has(key)?'checked':''}> ${label}</label>`).join('')}</div></details>
  </div>
  <div class="table-wrap workflow-table-wrap"><table class="workflow-table ready-table" aria-label="بارنامه‌های آماده پرداخت"><thead><tr><th scope="col"><input type="checkbox" data-ready-select="${entries.map(entry=>entry.key).join(',')}" ${entries.length&&chosen.length===entries.length?'checked':''} ${entries.length?(chosen.length&&chosen.length!==entries.length?'data-ready-partial':''):'disabled'} aria-label="انتخاب همه اقلام قابل پرداخت"></th><th scope="col">شماره بارنامه</th>${columns.map(([,label])=>`<th scope="col">${label}</th>`).join('')}<th scope="col">اقلام پرداخت</th><th scope="col">اقدام</th></tr></thead>
  ${visible.length?visible.map(record=>{
    const items=entries.filter(entry=>entry.key.startsWith(record.id+':'));
    const count=items.filter(item=>readySelection.has(item.key)).length;
    const open=readyExpanded.has(record.id);
    const queued=record.items.filter(item=>isPayable(item)&&item.status==='queue').length;
    return `<tbody class="ready-record"><tr class="ready-record-head"><td><input type="checkbox" data-ready-select="${items.map(item=>item.key).join(',')}" ${items.length&&count===items.length?'checked':''} ${items.length?(count&&count!==items.length?'data-ready-partial':''):'disabled'} aria-label="انتخاب همه اقلام بارنامه ${safe(record.id)}"></td>
    <th scope="row"><button class="id-link" data-detail="${safe(record.id)}">${safe(record.id)}</button></th>
    ${columns.map(([, , , value])=>`<td><bdi>${safe(value(record,items)||'—')}</bdi></td>`).join('')}
    <td><button class="text-btn ready-expand" data-ready-toggle="${safe(record.id)}" aria-expanded="${open}" aria-controls="ready-items-${safe(record.id)}">${number(items.length)} آماده <span aria-hidden="true">${open?'▴':'▾'}</span></button>${queued?`<small class="ready-queue-note">${number(queued)} قلم در صف پرداخت</small>`:''}</td>
    <td><details class="ops-menu ready-row-menu"><summary aria-label="اقدام‌های بارنامه ${safe(record.id)}" title="اقدام‌های بارنامه">•••</summary><div><button class="text-btn" data-detail="${safe(record.id)}">مشاهده بارنامه</button><button class="text-btn" data-ready-row-review="${safe(record.id)}" ${items.length?'':'disabled'}>تأیید پرداخت</button></div></details></td></tr>
    <tr id="ready-items-${safe(record.id)}" class="ready-items" ${open?'':'hidden'}><td colspan="${columns.length+4}">
      <div class="case-statement-scroll"><table class="case-statement"><thead><tr><th>انتخاب</th><th>قلم و دریافت‌کننده</th><th>حساب مبدأ</th><th>روش و حساب مقصد</th><th>مبلغ (ریال)</th><th>وضعیت</th></tr></thead><tbody>${record.items.map((item,index)=>{
        if(!isPayable(item))return '';
        const key=`${record.id}:${index}`;
        return `<tr><td>${readyForPayment(record,item)?`<input type="checkbox" data-ready-select="${key}" ${readySelection.has(key)?'checked':''} aria-label="انتخاب ${safe(item.title)} بارنامه ${safe(record.id)}">`:'—'}</td><th scope="row">${safe(item.title)}<small>${safe(recipientName(record,item)||'—')}</small></th><td>${safe(item.source?.payer||payerFor(record).name)}<small>${safe(item.source?.label||'ثبت نشده')}</small></td><td>${safe(item.destination?.method||(index===0?record.method:'—'))}<small><bdi>${safe(item.destination?.account||'ثبت نشده')}</bdi></small></td><td>${number(item.amount)}</td><td>${badge(item.status,true)}</td></tr>`;
      }).join('')}</tbody></table></div>
    </td></tr></tbody>`;
  }).join(''):`<tbody><tr><td colspan="${columns.length+4}">بارنامه‌ای با این فیلترها پیدا نشد.</td></tr></tbody>`}</table></div></div>`;
}
const previousTable=table;
table=function(list){
  if(page==='queue'){
    const entries=allPaymentItems().filter(entry=>['queue','unknown'].includes(entry.status)&&matches(entry.record));
    return `<div class="table-wrap workflow-table-wrap"><table class="workflow-table" aria-label="اقلام صف پرداخت"><thead><tr>${['شماره بارنامه','قلم پرداخت','دریافت‌کننده','مبلغ (ریال)','وضعیت','اقدام'].map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${entries.length?entries.map(entry=>`<tr><td><button class="id-link" data-detail="${safe(entry.record.id)}">${safe(entry.record.id)}</button></td><td>${safe(entry.title)}</td><td>${safe(recipientName(entry.record,entry))}</td><td>${number(entry.amount)}</td><td>${badge(entry.status,true)}</td><td><button class="text-btn" data-queue-result="${safe(entry.key)}">ثبت نتیجه آزمایشی</button></td></tr>`).join(''):'<tr><td colspan="6" class="empty">قلمی در صف پرداخت نیست.</td></tr>'}</tbody></table></div>`;
  }
  if(page!=='ready')return previousTable(list);
  return readyGrid(records.filter(record=>
    (stage(record)==='ready'||record.items.some(item=>readyForPayment(record,item)))&&
    matches({...record,method:[record.method,...record.items.filter(item=>readyForPayment(record,item)).map(item=>item.destination?.method)].filter(Boolean).join(' ')})
  ));
};
function readyFundingOptions(entry,method){
  return payerAccounts(entry.record,method).map(source=>`<option value="${safe(source.id)}" ${source.id===entry.source?.id||(!entry.source&&source.preferred)?'selected':''}>${safe(source.label)}</option>`).join('');
}
function reviewReadyFunding(keys){
  const entries=readyEntries(keys);
  if(!entries.length)return;
  if(new Set(entries.map(entry=>payerFor(entry.record).name)).size!==1){toast('فقط اقلام یک شرکت پرداخت‌کننده را انتخاب کنید.');return}
  const methods=paymentMethods.filter(method=>entries.every(entry=>payerAccounts(entry.record,method).length&&(!entry.destination?.account||method!=='ساتنا'||/^IR/i.test(entry.destination.account))));
  if(!methods.length){toast('روش مشترک سازگار با اقلام انتخاب‌شده وجود ندارد.');return}
  const first=entries[0], existing=first.destination?.method||first.record.method;
  const method=methods.includes(existing)?existing:methods[0];
  showModal('تغییر حساب مبدأ و روش پرداخت',`<p class="callout">${safe(payerFor(first.record).name)} · ${number(entries.length)} قلم انتخاب شده. حساب مقصد و مبلغ ثابت می‌مانند.</p>
    <form id="ready-funding" class="field-row" data-keys="${keys.join(',')}"><label>روش پرداخت<select name="method">${methods.map(option=>`<option ${option===method?'selected':''}>${safe(option)}</option>`).join('')}</select></label><label>حساب مبدأ<select name="source">${readyFundingOptions(first,method)}</select></label></form>`,
    '<button class="btn" data-action="close">انصراف</button><button class="btn primary" data-ready-save>ثبت تغییرات</button>');
}
function paymentKinds(){return [...new Set(allPaymentItems().map(entry=>entry.title))]}
function paymentRowAction(entry){
  if(!roles[role].pay||entry.status==='paid')return '<span class="muted-action">—</span>';
  if(entry.status==='queue')return `<button class="mini-action" data-settle-key="${entry.key}">ثبت نتیجه آزمایشی</button>`;
  return readyForPayment(entry.record,entry)?`<button class="mini-action" data-review-item="${entry.key}">بررسی پرداخت</button>`:'<span class="muted-action">—</span>';
}
function paymentItemsPanel(){
  const all=allPaymentItems(), list=filteredPaymentItems(), selected=selectedPaymentEntries();
  const readySelected=selected.filter(entry=>readyForPayment(entry.record,entry));
  const selectable=list.filter(entry=>readyForPayment(entry.record,entry)||entry.status==='queue');
  const allChecked=selectable.length>0&&selectable.every(entry=>paymentSelection.has(entry.key));
  const count=key=>key==='all'?all.length:all.filter(entry=>entry.status===key).length;
  return `<div class="payment-controls">
      <div class="status-chips">${paymentStatusOptions.map(([key,label])=>`<button class="status-chip ${paymentFilter===key?'active':''}" data-payment-filter="${key}">${label}<small>${number(count(key))}</small></button>`).join('')}</div>
      <div class="payment-tools">
        <label class="payment-kind">نوع جزء<select id="payment-kind"><option value="all">همه اجزا</option>${paymentKinds().map(title=>`<option ${paymentKind===title?'selected':''}>${safe(title)}</option>`).join('')}</select></label>
        <label class="payment-search"><span>⌕</span><input id="payment-query" value="${safe(paymentQuery)}" placeholder="بارنامه، راننده یا جزء" aria-label="جستجوی اقلام پرداخت"></label>
      </div>
    </div>
    ${selected.length?`<div class="bulk-bar"><strong>${number(selected.length)} قلم انتخاب شد</strong><span class="bulk-total">جمع ${number(selected.reduce((sum,entry)=>sum+entry.amount,0))} ریال</span><span class="spacer"></span><button class="btn primary" data-action="bulk-review" ${readySelected.length?'':'disabled'}>بررسی پرداخت ${number(readySelected.length)} قلم</button>${selected.some(entry=>entry.status==='queue')?'<button class="btn primary" data-action="bulk-settle">ثبت نتیجه آزمایشی اقلام در صف</button>':''}<button class="text-btn" data-action="bulk-clear">لغو انتخاب</button></div>`:''}
    <div class="table-wrap">
      <table class="pay-table">
        <thead><tr>
          <th><input type="checkbox" id="payment-select-all" aria-label="انتخاب همه اقلام قابل اقدام" ${allChecked?'checked':''} ${selectable.length?'':'disabled'}></th>
          <th>بارنامه</th><th>ذی‌نفع</th><th>جزء پرداخت</th><th>مبلغ</th><th>وضعیت جزء</th><th>اقدام</th>
        </tr></thead>
        <tbody>${list.length?list.map(entry=>{
          const meta=componentMeta(entry.title);
          const selectableRow=roles[role].pay&&(readyForPayment(entry.record,entry)||entry.status==='queue');
          return `<tr class="${paymentSelection.has(entry.key)?'selected':''}">
            <td>${selectableRow?`<input type="checkbox" data-pay-select="${entry.key}" aria-label="انتخاب ${safe(entry.title)} بارنامه ${entry.record.id}" ${paymentSelection.has(entry.key)?'checked':''}>`:''}</td>
            <td><button class="id-link" data-detail="${entry.record.id}">${entry.record.id}</button><span class="subtext">${entry.record.date}</span></td>
            <td>${safe(entry.beneficiary||entry.record.driver)}<span class="subtext">${safe(entry.record.company)}</span></td>
            <td><span class="component-chip ${meta.slug}">${componentIcon(entry.title)}${safe(entry.title)}</span></td>
            <td class="num"><strong>${number(entry.amount)}</strong><span class="subtext">ریال</span></td>
            <td>${badge(entry.status,true)}</td>
            <td>${paymentRowAction(entry)}</td>
          </tr>`;
        }).join(''):'<tr><td colspan="7" class="empty">قلمی با این فیلترها پیدا نشد. فیلتر نوع جزء یا وضعیت را تغییر دهید.</td></tr>'}</tbody>
      </table>
    </div>
    <div class="bottom-row"><span>نمایش ${number(list.length)} قلم از ${number(all.length)}</span><span>اقلام مستقل از وضعیت بارنامه‌اند</span></div>`;
}
function trackingPanel(){
  const all=allPaymentItems();
  const queue=all.filter(entry=>entry.status==='queue').length;
  const paid=all.filter(entry=>entry.status==='paid').length;
  const ready=all.filter(entry=>entry.status==='ready').length;
  const attention=all.filter(entry=>['suspended','unknown'].includes(entry.status)).length;
  const events=records.filter(record=>permitted(stage(record))).flatMap(record=>recordLogs(record).slice(0,5).map(entry=>({entry,record}))).slice(0,16);
  return `<div class="tracking-tiles">
      ${[['اقلام آماده پرداخت',ready,'ready'],['دستورهای در صف',queue,'queue'],['پرداخت‌های قطعی',paid,'paid'],['نیازمند پیگیری',attention,'attention']].map(([label,value,kind])=>`<div class="tracking-tile ${kind}"><span>${label}</span><strong>${number(value)}</strong><small>قلم مستقل</small></div>`).join('')}
    </div>
    <div class="tracking-grid">
      <section class="tracking-feed-wrap"><div class="section-bar"><div><span class="section-kicker">جریان رخدادها</span><h3>آخرین رویدادهای پرداخت</h3><p>هر ردیف به پرونده و جزء مربوط وصل می‌شود.</p></div><span class="demo-tag">سوابق ساختگی</span></div><div class="tracking-feed">${events.map(({entry,record})=>logRow(entry,record)).join('')}</div></section>
      <aside class="tracking-side"><div class="tracking-note"><span>✦</span><div><strong>یک پرونده، چند دستور پرداخت</strong><p>هر جزء پرداخت شناسه، وضعیت و تاریخچه مستقل دارد. دستور کمیسیون می‌تواند در صف باشد در حالی که سهم راننده هنوز در انتظار عملیات است.</p></div></div><div class="tracking-legend"><strong>راهنمای وضعیت</strong>${[['ready','آماده پرداخت'],['queue','در صف پرداخت'],['paid','پرداخت قطعی'],['attention','معلق یا نامشخص']].map(([kind,label])=>`<div><i class="legend-dot ${kind}"></i>${label}</div>`).join('')}</div></aside>
    </div>`;
}
function paymentPage(){
  const all=allPaymentItems();
  const ready=all.filter(entry=>entry.status==='ready').length;
  const queue=all.filter(entry=>entry.status==='queue').length;
  const paid=all.filter(entry=>entry.status==='paid').length;
  const readyTotal=all.filter(entry=>entry.status==='ready').reduce((sum,entry)=>sum+entry.amount,0);
  return heading('پرداخت‌ها و اجزای پرداخت','هر بارنامه چند جزء مستقل دارد؛ فقط جزء انتخاب‌شده را جلو ببرید')+`<div class="payments-summary">
      <div class="summary-tile"><span>آماده پرداخت</span><strong>${number(ready)}</strong><small>قلم مستقل</small></div>
      <div class="summary-tile"><span>جمع آماده پرداخت</span><strong>${number(readyTotal)}</strong><small>ریال</small></div>
      <div class="summary-tile"><span>در صف پرداخت</span><strong>${number(queue)}</strong><small>دستور نمونه</small></div>
      <div class="summary-tile"><span>پرداخت قطعی</span><strong>${number(paid)}</strong><small>سابقه نمایشی</small></div>
    </div>
    <div class="surface payments-surface">
      <div class="tabs">${[['items','اقلام پرداخت'],['tracking','پیگیری و لاگ']].map(([key,label])=>`<button class="tab ${paymentTab===key?'active':''}" data-payment-tab="${key}">${label}</button>`).join('')}</div>
      ${paymentTab==='items'?paymentItemsPanel():trackingPanel()}
    </div>`;
}

/* ---------- case modal ---------- */
function logRow(entry,record){
  const icons={create:'＋',doc:'▤',status:'⟳',pay:'✓',note:'✎'};
  return `<article class="log-row log-${safe(entry.type)}">
    <span class="log-icon">${icons[entry.type]||'•'}</span>
    <div class="log-body"><div class="log-title"><strong>${safe(entry.title)}</strong>${entry.amount?`<span class="log-amount">${number(entry.amount)} <small>ریال</small></span>`:''}</div><p>${safe(entry.detail)}</p><div class="log-meta">${record?`<button class="id-link" data-detail="${record.id}">${record.id}</button><i>·</i>`:''}<span>${safe(entry.actor)}</span><i>·</i><span>${safe(entry.time)}</span></div></div>
  </article>`;
}
function seedLogs(record){
  const logs=[];
  record.items.forEach(item=>{
    if(item.status==='paid')logs.push({type:'pay',title:`«${item.title}» پرداخت قطعی شد`,detail:`${number(item.amount)} ریال · نتیجه نمونه ارائه‌دهنده پرداخت`,time:`${record.date} · ۱۱:۲۰`,actor:'مسئول مالی',amount:item.amount});
    if(item.status==='queue')logs.push({type:'status',title:`«${item.title}» در صف پرداخت است`,detail:`${number(item.amount)} ریال · در انتظار نتیجه بانک`,time:`${record.date} · ۱۰:۵۰`,actor:'مسئول مالی',amount:item.amount});
    if(item.status==='ready')logs.push({type:'status',title:`«${item.title}» آماده پرداخت شد`,detail:`${number(item.amount)} ریال · مستقل از وضعیت سهم راننده`,time:`${record.date} · ۱۰:۱۵`,actor:'کارشناس عملیات',amount:item.amount});
    if(['suspended','unknown'].includes(item.status))logs.push({type:'status',title:`«${item.title}» نیازمند پیگیری است`,detail:'وضعیت نمونه معلق یا نامشخص؛ نتیجه واقعی متصل نیست',time:`${record.date} · ۰۹:۵۵`,actor:'سامانه',amount:item.amount});
  });
  logs.push({type:'doc',title:'بارنامه و مدارک حمل بارگذاری شد',detail:'بارنامه امضاشده، تصویر باسکول و مدارک راننده',time:`${record.date} · ۰۹:۰۵`,actor:'کارشناس عملیات'});
  logs.push({type:'create',title:'بارنامه در سامانه ثبت شد',detail:`${record.company} · مسیر ${record.route}`,time:`${record.date} · ۰۸:۳۰`,actor:'سامانه'});
  return logs;
}
function recordLogs(record){return (record.logs??=seedLogs(record))}
function invoiceSelectionSummary(record){
  const selected=[...invoiceSelection].map(index=>record.items[index]).filter(item=>item&&isPayable(item));
  return {count:selected.length,total:selected.reduce((sum,item)=>sum+item.amount,0),ready:selected.filter(item=>item.status==='ready').length,movable:selected.filter(item=>['working','suspended','unknown'].includes(item.status)).length};
}
function updateInvoiceSelectionUi(){
  if(!current)return;
  const record=records.find(entry=>entry.id===current);
  if(!record)return;
  const summary=invoiceSelectionSummary(record);
  const settlement=content.querySelector('.settlement-page');
  if(!settlement)return;
  settlement.querySelectorAll('[data-invoice-row]').forEach(row=>row.classList.toggle('selected',invoiceSelection.has(Number(row.dataset.invoiceRow))));
  const holder=settlement.querySelector('#invoice-pay-count');
  if(holder)holder.innerHTML=`<span>انتخاب: <strong>${number(summary.count)} قلم</strong></span><span>جمع: <strong>${number(summary.total)} ریال</strong></span>`;
  const reviewButton=settlement.querySelector('[data-action="invoice-review"]');
  if(reviewButton)reviewButton.disabled=!summary.ready;
}
function detailContent(record){
  if(detailTab==='operations')return operationsTab(record);
  if(detailTab==='activity')return activityTab(record);
  return '';
}
function paymentStatement(record){
  const items=record.items.filter(isPayable);
  const account=(name,value)=>`<strong>${safe(name||'—')}</strong>${value?`<small><bdi>${safe(value)}</bdi></small>`:''}`;
  if(!items.length)return '<p>قلم پرداختی ثبت نشده است.</p>';
  return `<div class="case-statement-scroll" role="region" aria-label="ریز اقلام پرداخت" tabindex="0"><table class="case-statement"><thead><tr>${['قلم پرداخت','مبدأ','مقصد','مبلغ (ریال)','وضعیت پرداخت','شماره تراکنش'].map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${items.map(item=>`<tr>
    <th scope="row">${safe(item.title)}</th>
    <td>${account(item.source?.payer,item.source?.label)}</td>
    <td>${account(item.destination?.holderName||item.recipient?.name||item.beneficiary,item.destination?.account)}${item.destination?.method?`<small>${safe(item.destination.method)}</small>`:''}</td>
    <td>${number(item.amount)}</td><td>${badge(item.status,true)}</td>
    <td>${item.transactionId?`<bdi>${safe(item.transactionId)}</bdi>`:item.status==='paid'?'ثبت نشده':'صادر نشده'}</td>
  </tr>`).join('')}</tbody></table></div>`;
}
function operationsTab(record){
  const docs=[
    {kind:'pdf',icon:'▤',name:'بارنامه رسمی',meta:'PDF · ۲۴۰ کیلوبایت · ثبت‌شده',preview:'waybill'},
    {kind:'sheet',icon:'◫',name:'ریزصورت پرداخت',meta:'سند محاسباتی · همین نشست',preview:'receipt'},
    {kind:'image',icon:'▧',name:'تصویر باسکول',meta:'JPG · در انتظار بارگذاری',preview:'image'},
    {kind:'zip',icon:'▣',name:'مدارک راننده',meta:'ZIP · ۲ فایل · گواهینامه و کارت',preview:'archive'}
  ];
  return `<div class="operations-grid">
    <section class="surface inset">
      <div class="section-bar"><div><span class="section-kicker">تخلیه و باسکول</span><h3>وزن و اختلاف بار</h3></div><span class="demo-tag">پیش‌نمایش فرم</span></div>
      <div class="weigh-row">
        <div class="weigh-tile"><span>وزن بارگیری</span><strong>${number(record.weight||0)}</strong><small>کیلوگرم · ثبت بارنامه</small></div>
        <div class="weigh-tile accent"><span>وزن تخلیه</span><strong>—</strong><small>در انتظار دریافت باسکول</small></div>
        <div class="weigh-tile"><span>اختلاف مجاز</span><strong>± ۵۰۰</strong><small>کیلوگرم</small></div>
      </div>
      <div class="field-row"><label>تاریخ تخلیه<input placeholder="۱۴۰۵/۰۹/۲۳" disabled></label><label>شماره توزین مقصد<input placeholder="ثبت نشده" disabled></label></div>
      <div class="notice">اثر کسری یا اضافه بار پس از تصویب فرمول و دریافت وزن باسکول محاسبه می‌شود.</div>
      <div class="operations-actions"><button class="btn" data-demo-note="دریافت از باسکول در این نسخه نمایشی فعال نیست.">دریافت از باسکول</button><button class="btn" data-demo-note="ثبت دستی وزن پس از اتصال فرم عملیاتی فعال می‌شود.">ثبت دستی</button></div>
    </section>
    <section class="surface inset documents-panel">
      <div class="section-bar"><div><span class="section-kicker">اسناد پرونده</span><h3>ضمائم و خروجی‌ها</h3></div><span class="doc-count">${number(docs.length)} سند</span></div>
      <div class="upload-zone"><span>⇪</span><div><strong>افزودن ضمیمه</strong><small>کشیدن فایل یا انتخاب از سیستم · نمایشی</small></div><button class="btn" data-demo-note="بارگذاری فایل در این نمونه فعال نیست.">انتخاب فایل</button></div>
      <div class="document-grid">${docs.map(doc=>`<button class="doc-card" data-doc-preview="${doc.preview}"><span class="doc-icon ${doc.kind}">${doc.icon}</span><div><strong>${doc.name}</strong><small>${doc.meta}</small></div><b>←</b></button>`).join('')}</div>
    </section>
  </div>`;
}
function activityTab(record){
  const logs=recordLogs(record);
  const filters=[['all','همه رویدادها'],['pay','پرداخت'],['status','تغییر وضعیت'],['doc','اسناد'],['create','ثبت پرونده']];
  const visible=logFilter==='all'?logs:logs.filter(entry=>entry.type===logFilter);
  return `<div class="surface inset activity-panel">
    <div class="section-bar"><div><span class="section-kicker">ردگیری پرونده</span><h3>سوابق و لاگ پرداخت</h3><p>رویدادها بر اساس جزء پرداخت، سند و اقدام عملیاتی.</p></div><span class="demo-tag">سوابق نمایشی</span></div>
    <div class="log-filters">${filters.map(([key,label])=>`<button class="log-filter ${logFilter===key?'active':''}" data-log-filter="${key}">${label}<small>${number(key==='all'?logs.length:logs.filter(entry=>entry.type===key).length)}</small></button>`).join('')}</div>
    <div class="log-feed">${visible.length?visible.map(entry=>logRow(entry)).join(''):'<div class="empty-state compact"><span>◷</span><h2>رویدادی در این دسته نیست</h2><small>فیلتر دیگری را انتخاب کنید.</small></div>'}</div>
  </div>`;
}
function printSheet(record,mode){
  const total=shareGroups(record).reduce((sum,group)=>sum+group.amount,0);
  const isReceipt=mode==='receipt';
  return `<div class="print-sheet">
    <div class="print-watermark">${isReceipt?'صورتحساب':'بارنامه'}</div>
    <header class="print-head">
      <div class="print-brand"><span class="brand-icon">ص</span><div><strong>صبابار</strong><small>سامانه ترنسپورت</small></div></div>
      <div class="print-title"><span>${isReceipt?'صورتحساب اجزای پرداخت':'بارنامه حمل بار'}</span><h3>${safe(record.id)}</h3><small>${record.date} · نسخه نمایشی</small></div>
      <div class="print-status">${badge(stage(record))}<small>وضعیت سهم اصلی</small></div>
    </header>
    <div class="print-parties">
      <div><span>راننده</span><strong>${safe(record.driver)}</strong><small>${safe(record.national)}</small></div>
      <div><span>باربری</span><strong>${safe(record.company)}</strong><small>${safe(record.owner)}</small></div>
      <div><span>مسیر</span><strong>${safe(record.origin||'')} ← ${safe(record.destination||'')}</strong><small>${safe(record.goods||'کالا')} · ${number(record.weight||0)} کیلوگرم</small></div>
      <div><span>سریال / پلاک</span><strong>${safe(record.serial||'—')}</strong><small>${safe(record.plate||'—')}</small></div>
    </div>
    ${isReceipt?settlementBreakdown(record,false):''}
    <table class="print-table"><thead><tr><th>شرح جزء پرداخت</th><th>وضعیت</th><th>مبلغ (ریال)</th></tr></thead><tbody>${record.items.map(item=>`<tr><td><strong>${safe(item.title)}</strong><small>${componentMeta(item.title).hint}</small></td><td>${badge(item.status,true)}</td><td>${number(item.amount)}</td></tr>`).join('')}</tbody></table>
    <div class="print-summary"><div><span>جمع اجزای صورت‌حساب</span><strong>${number(total)} ریال</strong></div><div class="net"><span>سهم خالص راننده</span><strong>${number(record.items[0].amount)} ریال</strong></div></div>
    <div class="print-signatures"><div><span>مهر و امضای باربری</span></div><div><span>مهر و امضای صبابار</span></div></div>
    <p class="print-note">این سند پیش‌نمایش طراحی است و سند رسمی یا مالی محسوب نمی‌شود. مبالغ از داده ساختگی محاسبه شده‌اند.</p>
  </div>`;
}
function openPrintPreview(record,mode){
  if(!record)return;
  showModal(mode==='receipt'?'پیش‌نمایش صورتحساب':'پیش‌نمایش بارنامه',printSheet(record,mode),`<button class="btn" data-experience="back-detail">بازگشت به پرونده</button><button class="btn primary" data-action="print">چاپ / ذخیره PDF</button>`);
  modal.closest('.modal')?.classList.add('print-modal');
}
function openDocPreview(kind){
  const record=records.find(entry=>entry.id===current);
  if(!record)return;
  if(kind==='waybill'||kind==='receipt')return openPrintPreview(record,kind==='receipt'?'receipt':'waybill');
  const copy=kind==='image'?['تصویر باسکول ثبت نشده','در نسخه عملیاتی، تصویر توزین مقصد در همین قلم به پرونده متصل می‌شود.']:['مدارک راننده فشرده شده','گواهینامه، کارت هوشمند و بیمه‌نامه پس از بارگذاری در همین بخش قابل مشاهده‌اند.'];
  showModal('پیش‌نمایش ضمیمه',`<div class="doc-placeholder"><span>▤</span><h3>${copy[0]}</h3><p>${copy[1]}</p></div>`,`<button class="btn" data-experience="back-detail">بازگشت به پرونده</button>`);
}
detail=function(id){
  const record=records.find(entry=>entry.id===id);
  if(!record||!permitted(stage(record)))return;
  current=id;
  if(detailTab==='invoice'){
    const wasOnSettlement=Boolean(content.querySelector('.settlement-page'));
    overlay.classList.add('hidden');
    document.querySelector('#crumb').textContent='تسویه بارنامه';
    content.innerHTML=`<section class="settlement-page">
      <header class="settlement-header"><div><button class="text-btn" data-action="leave-settlement">بازگشت به فهرست</button><h1 tabindex="-1">تسویه بارنامه <bdi>${safe(id)}</bdi></h1><p>${safe(record.driver)} · ${safe(record.company)} · ${badge(stage(record))}</p></div><button class="btn" data-detail="${safe(id)}">مشاهده بارنامه</button></header>
      ${detailContent(record)}
      <details class="case-disclosure"><summary>سوابق و لاگ پرداخت</summary>${activityTab(record)}</details>
    </section>`;
    updateInvoiceSelectionUi();
    if(!wasOnSettlement){window.scrollTo(0,0);content.querySelector('h1').focus({preventScroll:true})}
    return;
  }
  const total=record.items.reduce((sum,item)=>sum+item.amount,0);
  const readyCount=record.items.filter(item=>item.status==='ready').length;
  const queueCount=record.items.filter(item=>item.status==='queue').length;
  const paidCount=record.items.filter(item=>item.status==='paid').length;
  const otherCount=record.items.length-readyCount-queueCount-paidCount;
  showModal(`پرونده بارنامه ${id}`,`<div class="case-hero">
      <div class="case-hero-main"><span class="case-kicker">شماره بارنامه</span><h2><bdi>${safe(record.id)}</bdi></h2><dl class="case-document-id"><div><dt>سریال بارنامه</dt><dd><bdi>${safe(record.serial||'—')}</bdi></dd></div><div><dt>تاریخ صدور</dt><dd><bdi>${safe(record.date||'—')}</bdi></dd></div></dl><div class="case-tags">${badge(stage(record))}</div></div>
      <div class="case-hero-figures"><div class="case-figure"><span>سهم خالص راننده</span><strong>${number(record.items[0].amount)}</strong><small>ریال</small></div><div class="case-figure"><span>جمع اجزای صورت‌حساب</span><strong>${number(total)}</strong><small>ریال</small></div></div>
    </div>
    <div class="case-stats">
      <div class="case-stat ready"><i></i><span>آماده پرداخت</span><strong>${number(readyCount)}</strong></div>
      <div class="case-stat queue"><i></i><span>در صف پرداخت</span><strong>${number(queueCount)}</strong></div>
      <div class="case-stat paid"><i></i><span>پرداخت‌شده</span><strong>${number(paidCount)}</strong></div>
      <div class="case-stat other"><i></i><span>در انتظار / معلق</span><strong>${number(otherCount)}</strong></div>
    </div>
    <div class="case-body case-sections">
      <details class="case-disclosure" ${detailTab==='overview'?'open':''}><summary>مشخصات بارنامه</summary><div>${overviewTab(record)}</div></details>
      <details class="case-disclosure" ${detailTab==='statement'||stage(record)==='paid'?'open':''}><summary>صورت‌حساب و وضعیت پرداخت</summary><div>${paymentStatement(record)}</div></details>
      <details class="case-disclosure" ${detailTab==='operations'?'open':''}><summary>عملیات و اسناد</summary><div>${canPrepare(record)?`<button class="btn case-open-settlement" data-settlement="${safe(id)}">ثبت اطلاعات تسویه</button>`:''}${operationsTab(record)}</div></details>
      <details class="case-disclosure" ${detailTab==='activity'?'open':''}><summary>سوابق و لاگ پرداخت</summary><div>${activityTab(record)}</div></details>
    </div>`,
    `${roles[role].pay&&['ready','suspended'].includes(stage(record))?'<button class="btn" data-action="return">بازگشت به عملیات</button>':''}<button class="btn" data-action="print-receipt">پیش‌نمایش صورتحساب</button>${roles[role].pay?`<button class="btn primary" data-action="detail-pay" ${record.items.some(item=>item.status==='ready')?'':'disabled'}>بررسی پرداخت</button>`:''}`);
  modal.closest('.modal')?.classList.add('case-modal');
};

/* ---------- item transitions ---------- */
function approvePreparation(record){
  if(!canPrepare(record)||record.items.some(item=>isPayable(item)&&['queue','unknown','suspended'].includes(item.status)))return false;
  const open=record.items.filter(item=>isPayable(item)&&['working','ready'].includes(item.status));
  open.forEach(item=>{item.status='ready'});
  recordLogs(record).unshift({type:'status',title:'آماده‌سازی بارنامه تأیید شد',detail:`${number(open.length)} قلم باز یکجا به مالی تحویل شد`,time:'همین حالا',actor:roles[role].label});
  save();
  return true;
}
function returnBlock(record){
  if(!roles[role].pay||!record)return 'دسترسی یا بارنامه معتبر نیست.';
  if(stage(record)==='paid')return 'سهم اصلی راننده قطعی شده است.';
  if(record.items.some(item=>isPayable(item)&&['queue','unknown'].includes(item.status)))return 'دستور در صف یا نامشخص دارد؛ ابتدا نتیجه را مشخص کنید.';
  if(!['ready','suspended'].includes(stage(record)))return 'بارنامه در مرحله قابل بازگشت نیست.';
  if(record.items.some(item=>isPayable(item)&&item.status==='suspended'&&!item.nonPaymentConfirmed))return 'ابتدا عدم پرداخت اقلام معلق را احراز کنید.';
  return '';
}
function returnPreparation(record,reason=''){
  if(returnBlock(record))return false;
  record.items.filter(item=>isPayable(item)&&item.status!=='paid').forEach(item=>{item.status='working'});
  recordLogs(record).unshift({type:'status',title:'بارنامه به عملیات بازگشت',detail:reason||'پرداخت‌های قطعی حفظ شدند',time:'همین حالا',actor:roles[role].label});
  save();
  return true;
}

function settleDemo(keys,outcome='paid'){
  if(!roles[role].pay||!['paid','unknown','suspended'].includes(outcome))return 0;
  const entries=allPaymentItems().filter(entry=>['queue','unknown'].includes(entry.status)&&keys.includes(entry.key));
  entries.forEach(entry=>{
    const logs=recordLogs(entry.record);
    const item=entry.record.items[entry.index];
    if(outcome!=='paid'){
      item.status=outcome;
      item.nonPaymentConfirmed=outcome==='suspended';
      logs.unshift({type:'status',title:itemNames[outcome],detail:entry.title,time:'همین حالا',actor:roles[role].label});
      paymentSelection.delete(entry.key);
      return;
    }
    item.status='paid';
    item.transactionId='DEMO-'+crypto.randomUUID();
    logs.unshift({type:'status',title:`«${entry.title}» پرداخت قطعی آزمایشی شد`,detail:`${number(entry.amount)} ریال · ${item.transactionId}`,time:'همین حالا',actor:roles[role].label,amount:entry.amount});
    paymentSelection.delete(entry.key);
  });
  if(entries.length)save();
  return entries.length;
}
let settlementKeys=[];
function reviewSettlement(keys){
  if(!roles[role].pay)return;
  const entries=allPaymentItems().filter(entry=>['queue','unknown'].includes(entry.status)&&keys.includes(entry.key));
  if(!entries.length)return;
  settlementKeys=entries.map(entry=>entry.key);
  showModal('ثبت نتیجه پرداخت آزمایشی',`<p class="callout">نتیجه انتخاب‌شده برای اقلام زیر ثبت می‌شود. هیچ وجهی منتقل نمی‌شود.</p><ul>${entries.map(entry=>`<li>${entry.record.id} · ${safe(entry.title)} · ${number(entry.amount)} ریال</li>`).join('')}</ul>`,
    '<label>نتیجه آزمایشی <select id="queue-demo-result"><option value="paid">پرداخت قطعی</option><option value="suspended">عدم پرداخت قطعی</option><option value="unknown">نامشخص</option></select></label><button class="btn" data-action="close">انصراف</button><button class="btn primary" data-action="settle-demo">ثبت نتیجه آزمایشی</button>');
}

/* ---------- payment review modal ---------- */
preview=function(ids,keys=null){
  if(!roles[role].pay)return;
  const entries=keys?keys.map(key=>{
    const [id,index]=key.split(':');
    const record=records.find(entry=>entry.id===id);
    const item=record?.items[Number(index)];
    return record&&item?{...item,beneficiary:recipientName(record,item),record,index:Number(index),key}:null;
  }).filter(entry=>entry&&readyForPayment(entry.record,entry)):records.filter(record=>ids.includes(record.id)).flatMap(record=>record.items.map((item,index)=>({...item,beneficiary:recipientName(record,item),record,index,key:`${record.id}:${index}`})).filter(entry=>readyForPayment(entry.record,entry)));
  if(!entries.length){toast('جزء آماده پرداختی برای این انتخاب وجود ندارد.');return}
  if(new Set(entries.map(entry=>payerFor(entry.record).name)).size!==1){toast('تأیید پرداخت را برای یک شرکت پرداخت‌کننده انجام دهید.');return}
  reviewKind='all';
  const kinds=[...new Set(entries.map(entry=>entry.title))];
  const total=entries.reduce((sum,entry)=>sum+entry.amount,0);
  showModal(page==='ready'?'تأیید پرداخت':'بررسی و ارسال پرداخت',`<div class="review-summary">
      <div class="review-tile"><span>بارنامه</span><strong id="review-waybills">${number(new Set(entries.map(entry=>entry.record.id)).size)}</strong><small>پرونده</small></div>
      <div class="review-tile"><span>اجزای انتخابی</span><strong id="review-count">${number(entries.length)}</strong><small>قلم آماده</small></div>
      <div class="review-tile total"><span>جمع پرداختی</span><strong id="review-total">${number(total)}</strong><small>ریال</small></div>
    </div>
    <p class="callout">فقط اجزای آماده پرداخت نمایش داده شده‌اند. انتخاب نوع جزء، بقیه اجزای همان بارنامه را دست نمی‌زند؛ این محیط به بانک متصل نیست.</p>
    <div class="review-kinds">${[{key:'all',label:'همه اجزا',count:entries.length},...kinds.map(title=>({key:title,label:title,count:entries.filter(entry=>entry.title===title).length}))].map(kind=>`<button class="kind-chip ${kind.key==='all'?'active':''}" data-review-kind="${safe(kind.key)}">${safe(kind.label)}<small>${number(kind.count)}</small></button>`).join('')}</div>
    <div class="review-grid">
      <div class="table-wrap review-table"><table><thead><tr><th><input type="checkbox" checked disabled aria-label="همه اقلام انتخابی"></th><th>بارنامه</th><th>ذی‌نفع</th><th>جزء پرداخت</th><th>مبلغ</th><th>روش و مقصد</th><th>پرداخت‌کننده و مبدأ</th></tr></thead><tbody>${entries.map(entry=>`<tr data-kind="${safe(entry.title)}"><td><input type="checkbox" data-pay-item value="${entry.key}" data-amount="${entry.amount}" checked aria-label="انتخاب ${safe(entry.title)} بارنامه ${entry.record.id}"></td><td><button class="id-link" data-review-open="${entry.record.id}">${entry.record.id}</button></td><td>${safe(entry.beneficiary||entry.record.driver)}</td><td><span class="component-chip ${componentMeta(entry.title).slug}">${componentIcon(entry.title)}${safe(entry.title)}</span></td><td class="num">${number(entry.amount)}</td><td>${entry.destination?`${safe(entry.destination.method)} · <bdi>${safe(entry.destination.account)}</bdi>`:"—"}</td><td>${entry.source?`${safe(entry.source.payer)} · ${safe(entry.source.label)}`:"تکمیل نشده"}</td></tr>`).join('')}</tbody></table></div>
      <aside class="review-side">
        <div class="review-note"><strong>تجمیع مقصد یکسان</strong><p>پس از بررسی سازگاری حساب مبدأ، مقصد، روش و ارائه‌دهنده انجام می‌شود و سهم هر بارنامه حفظ می‌شود.</p></div>
      </aside>
    </div>
    <div class="notice">نتیجه فقط برای اقلام انتخاب‌شده ثبت می‌شود. وضعیت بارنامه از نتیجه سهم اصلی راننده پیروی می‌کند.</div>`,
    `${page==='ready'?'':'<label>نتیجه آزمایشی <select id="demo-payment-outcome"><option value="paid">پرداخت قطعی</option><option value="suspended">معلق</option></select></label>'}<button class="btn" data-action="close">انصراف</button><button class="btn primary" data-action="queue-demo">${page==='ready'?'تأیید پرداخت':'تأیید نتیجه آزمایشی'}</button>`);
  modal.closest('.modal')?.classList.add('wide-modal');
  updatePaymentTotal();
};
function updatePaymentTotal(){
  const checked=[...modal.querySelectorAll('[data-pay-item]:checked')];
  const total=checked.reduce((sum,input)=>sum+Number(input.dataset.amount),0);
  const waybills=new Set(checked.map(input=>input.value.split(':')[0])).size;
  const count=modal.querySelector('#review-count');
  if(count)count.textContent=number(checked.length);
  const totalNode=modal.querySelector('#review-total');
  if(totalNode)totalNode.textContent=number(total);
  const waybillNode=modal.querySelector('#review-waybills');
  if(waybillNode)waybillNode.textContent=number(waybills);
  const submit=modal.querySelector('[data-action="queue-demo"]');
  if(submit)submit.disabled=!checked.length;
}
function setReviewKind(kind){
  reviewKind=kind;
  modal.querySelectorAll('[data-review-kind]').forEach(chip=>chip.classList.toggle('active',chip.dataset.reviewKind===kind));
  modal.querySelectorAll('tr[data-kind]').forEach(row=>{
    const visible=kind==='all'||row.dataset.kind===kind;
    row.hidden=!visible;
    const input=row.querySelector('[data-pay-item]');
    if(input)input.checked=visible;
  });
  updatePaymentTotal();
}

/* ---------- events ---------- */
document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const rowMenu=button.closest('.ready-row-menu');
  if(rowMenu)rowMenu.open=false;
  if(button.dataset.readyRowReview){preview([button.dataset.readyRowReview]);return}
  if(button.dataset.readyToggle){
    const id=button.dataset.readyToggle;
    readyExpanded.has(id)?readyExpanded.delete(id):readyExpanded.add(id);
    const open=readyExpanded.has(id);
    document.getElementById(button.getAttribute('aria-controls')).hidden=!open;
    button.setAttribute('aria-expanded',String(open));
    button.querySelector('span').textContent=open?'▴':'▾';
    return;
  }
  if(button.hasAttribute('data-ready-review')||button.hasAttribute('data-ready-edit')||button.hasAttribute('data-ready-return-group')){
    const picked=[...document.querySelectorAll('.ready-record tbody [data-ready-select]:checked')].map(input=>input.dataset.readySelect);
    if(button.hasAttribute('data-ready-return-group'))requestReturn([...new Set(picked.map(key=>key.split(':')[0]))]);
    else if(button.hasAttribute('data-ready-edit'))reviewReadyFunding(picked);
    else preview(null,picked);
    return;
  }
  if(button.hasAttribute('data-ready-save')){
    const form=modal.querySelector('#ready-funding');
    if(!roles[role].pay||!form)return;
    const entries=readyEntries(form.dataset.keys.split(','));
    const {method,source}=Object.fromEntries(new FormData(form));
    const changes=entries.map(entry=>[entry,payerAccounts(entry.record,method).find(account=>account.id===source)]);
    if(!changes.length||changes.length!==form.dataset.keys.split(',').length||new Set(entries.map(entry=>payerFor(entry.record).name)).size!==1||changes.some(([,account])=>!account)){toast('انتخاب دیگر قابل اعمال نیست.');return}
    changes.forEach(([entry,account])=>{
      const item=entry.record.items[entry.index];
      item.source=account;
      item.destination={...item.destination,method};
      recordLogs(entry.record).unshift({type:'status',title:'مبدأ یا روش پرداخت تغییر کرد',detail:`${item.title} · ${account.label} · ${method}`,time:'همین حالا',actor:roles[role].label});
    });
    save();overlay.classList.add('hidden');render();toast('تغییرات اقلام انتخاب‌شده ثبت شد.');return;
  }
  if(button.dataset.detail){detailTab='overview';invoiceSelection.clear();logFilter='all';detail(button.dataset.detail)}
  if(button.dataset.settlement){detailTab='invoice';invoiceSelection.clear();logFilter='all';detail(button.dataset.settlement)}
  if(button.dataset.detailTab){detailTab=button.dataset.detailTab;if(detailTab==='invoice')invoiceSelection.clear();detail(current)}
  if(button.dataset.accessRole){accessRole=button.dataset.accessRole;render()}
  if(button.dataset.paymentTab){paymentTab=button.dataset.paymentTab;render()}
  if(button.dataset.paymentFilter){paymentFilter=button.dataset.paymentFilter;render()}
  if(button.dataset.reviewKind!==undefined){setReviewKind(button.dataset.reviewKind)}
  if(button.dataset.logFilter){
    logFilter=button.dataset.logFilter;
    const logDisclosure=button.closest('.case-disclosure');
    if(logDisclosure){
      const record=records.find(entry=>entry.id===current);
      if(record)logDisclosure.querySelector('.activity-panel').outerHTML=activityTab(record);
    }else detail(current);
  }
  if(button.dataset.reviewItem)preview(null,[button.dataset.reviewItem]);
  if(button.dataset.settleKey)reviewSettlement([button.dataset.settleKey]);
  if(button.dataset.docPreview){openDocPreview(button.dataset.docPreview)}
  if(button.dataset.demoNote){toast(button.dataset.demoNote)}
  if(button.dataset.reviewOpen){overlay.classList.add('hidden');detail(button.dataset.reviewOpen)}
  if(button.dataset.experience==='back-detail'){detail(current)}
  const action=button.dataset.action;
  if(action==='leave-settlement'){
    const id=current;
    invoiceSelection.clear();detailTab='overview';render();
    content.querySelector(`[data-settlement="${id}"]`)?.focus();
  }
  if(button.dataset.queueResult)reviewSettlement([button.dataset.queueResult]);
  if(action==='bulk-settle')reviewSettlement(selectedPaymentEntries().map(entry=>entry.key));
  if(action==='settle-demo'){
    const moved=settleDemo(settlementKeys,modal.querySelector('#queue-demo-result')?.value||'paid');
    settlementKeys=[];
    overlay.classList.add('hidden');render();
    toast(moved?`نتیجه آزمایشی ${number(moved)} قلم ثبت شد.`:'قلم قابل بررسی پیدا نشد.');
  }
  if(action==='bulk-review'){const keys=selectedPaymentEntries().filter(entry=>entry.status==='ready').map(entry=>entry.key);if(!keys.length){toast('جزء آماده‌ای در انتخاب نیست.');return}preview(null,keys)}
  if(action==='bulk-clear'){paymentSelection.clear();render()}
  if(action==='review-preparation'){
    const record=records.find(entry=>entry.id===current);
    if(!canPrepare(record))return;
    if(!record.unloadDate){toast('ابتدا تاریخ تخلیه را ثبت کنید.');return}
    if(record.items.some(item=>isPayable(item)&&item.status==='working'&&(!item.destination?.verified||!item.source))){toast('حساب مبدأ و مقصد همه اقلام باز را ثبت و استعلام کنید.');return}
    const {net,commissions,legacyDeductions}=calculateSettlement(record);
    if(net<0){toast('مانده منفی است؛ اقلام و مبلغ کل را بررسی کنید.');return}
    const deductions=[...legacyDeductions,...(record.deductions||[])].reduce((sum,item)=>sum+item.amount,0);
    showModal('تأیید عملیات بارنامه',`<p>بارنامه ${safe(record.id)} با تمام اقلام باز به مالی تحویل می‌شود.</p><dl class="prep-summary"><div><dt>خالص راننده</dt><dd>${number(net)} ریال</dd></div><div><dt>کسورات</dt><dd>${number(deductions)} ریال</dd></div><div><dt>کمیسیون</dt><dd>${number(commissions.reduce((sum,item)=>sum+item.amount,0))} ریال</dd></div></dl>`,
      '<button class="btn" data-action="close">بازبینی دوباره</button><button class="btn primary" data-action="confirm-preparation">تأیید و ارسال به آماده پرداخت</button>');
  }
  if(action==='confirm-preparation'){
    const record=records.find(entry=>entry.id===current);
    if(!approvePreparation(record)){toast('پرونده قابل ارسال نیست؛ وضعیت اقلام را بررسی کنید.');return}
    invoiceSelection.clear();overlay.classList.add('hidden');detailTab='overview';
    page=permitted('ready')?'ready':'working';render();toast('بارنامه و همه اقلام باز به مالی تحویل شدند.');
  }
  if(action==='invoice-review')preview(null,[...invoiceSelection].map(index=>`${current}:${index}`));
  if(action==='detail-pay'){const record=records.find(entry=>entry.id===current);if(!record)return;const keys=record.items.map((item,index)=>item.status==='ready'?`${record.id}:${index}`:null).filter(Boolean);if(!keys.length){toast('جزء آماده پرداختی در این پرونده نیست.');return}preview(null,keys)}
  if(action==='print-receipt'){const record=records.find(entry=>entry.id===current);openPrintPreview(record,'receipt')}
  if(action==='print')window.print();
  if(action==='queue-demo'){
    if(!roles[role].pay)return;
    const keys=[...modal.querySelectorAll('[data-pay-item]:checked')].map(input=>input.value);
    if(page==='ready'){
      const confirmed=confirmReadyPayment(keys);
      if(!confirmed){toast('انتخاب تغییر کرده است. اقلام آمادهٔ یک شرکت را دوباره انتخاب کنید.');return}
      paymentSelection.clear();selected.clear();overlay.classList.add('hidden');render();
      toast(`پرداخت ${number(confirmed)} قلم تأیید شد.`);
      return;
    }
    const outcome=modal.querySelector('#demo-payment-outcome')?.value;
    if(!['paid','suspended'].includes(outcome))return;
    if(readyEntries(keys).length!==keys.length||new Set(readyEntries(keys).map(entry=>payerFor(entry.record).name)).size!==1)return;
    if(allPaymentItems().some(entry=>keys.includes(entry.key)&&(entry.record.deductions||entry.recipient)&&(!entry.destination?.account||!entry.source))){
      toast('روش، مبدأ و مقصد اقلام انتخابی را در تسویه تکمیل کنید.');return;
    }
    let moved=0;
    keys.forEach(key=>{
      const [id,index]=key.split(':');
      const record=records.find(entry=>entry.id===id);
      const item=record?.items[Number(index)];
      if(!item||!readyForPayment(record,item))return;
      const logs=recordLogs(record);
      item.status=outcome;
      item.nonPaymentConfirmed=outcome==='suspended';
      if(outcome==='paid')item.transactionId='DEMO-'+crypto.randomUUID();
      logs.unshift({type:'pay',title:`«${item.title}» · ${itemNames[outcome]}`,detail:`${number(item.amount)} ریال · ${item.transactionId||'پرداخت آزمایشی'}`,time:'همین حالا',actor:'مسئول مالی',amount:item.amount});
      readySelection.delete(key);
      moved++;
    });
    if(!moved){toast('جزء آماده‌ای برای ثبت وجود ندارد.');return}
    save();paymentSelection.clear();selected.clear();overlay.classList.add('hidden');render();
    toast(`نتیجه ${number(moved)} قلم ثبت شد: ${itemNames[outcome]}.`);
  }
  if(action==='return')requestReturn();
  if(action==='confirm-return'){
    const reason=modal.querySelector('#return-reason')?.value.trim();
    if(!reason){toast('علت بازگشت را بنویسید.');return}
    const ids=button.dataset.returnIds.split(',');
    const targets=returnTargets(ids);
    if(!targets.length){toast('هیچ بارنامه‌ای قابل بازگشت نیست.');return}
    targets.forEach(record=>{
      returnPreparation(record,reason);
      record.items.forEach((item,index)=>readySelection.delete(`${record.id}:${index}`));
    });
    overlay.classList.add('hidden');render();
    toast(`${number(targets.length)} بارنامه بازگشت؛ ${number(ids.length-targets.length)} بارنامه بدون تغییر ماند.`);
  }
});
function returnTargets(ids){
  return [...new Set(ids)].map(id=>records.find(record=>record.id===id)).filter(record=>!returnBlock(record));
}
function requestReturn(ids=[current]){
  const targets=returnTargets(ids);
  const rows=ids.map(id=>{
    const record=records.find(entry=>entry.id===id);
    const items=record?.items.filter(isPayable)||[];
    const titles=items.filter(item=>item.status==='paid').map(item=>safe(item.title)).join('، ');
    return `<tr><td>${safe(id)}</td><td>${safe(returnBlock(record)||'قابل بازگشت')}</td><td>${number(items.filter(item=>item.status!=='paid').length)}</td><td>${titles||'—'}</td></tr>`;
  }).join('');
  showModal('بازگشت به در انتظار عملیات',`<p class="callout">اقلام قطعی و سوابقشان حفظ می‌شوند.</p><div class="table-wrap"><table class="mini-table"><thead><tr><th>بارنامه</th><th>نتیجه بررسی</th><th>تعداد اقلام باز</th><th>اقلام قطعی</th></tr></thead><tbody>${rows}</tbody></table></div>${targets.length?'<label>علت بازگشت <textarea id="return-reason" rows="2" required></textarea></label>':''}`,`<button class="btn" data-action="close">بستن</button>${targets.length?`<button class="btn primary" data-action="confirm-return" data-return-ids="${safe(ids.join(','))}">بازگشت ${number(targets.length)} بارنامه</button>`:''}`);
}
overlay.addEventListener('click',event=>{if(event.target===overlay)overlay.classList.add('hidden')});
document.addEventListener('change',event=>{
  if(event.target.dataset.readyColumn){
    const key=event.target.dataset.readyColumn;
    event.target.checked?readyColumnKeys.add(key):readyColumnKeys.delete(key);
    try{localStorage.setItem('transport-ready-columns',JSON.stringify([...readyColumnKeys]))}catch{}
    render();
    content.querySelector('.ready-columns').open=true;
    content.querySelector(`[data-ready-column="${key}"]`)?.focus();
    return;
  }
  if(event.target.id==='ready-company'){readyCompany=event.target.value;readySelection.clear();render();return}
  if(event.target.hasAttribute('data-ready-select')){
    event.target.dataset.readySelect.split(',').filter(Boolean).forEach(key=>event.target.checked?readySelection.add(key):readySelection.delete(key));
    render();return;
  }
  if(event.target.matches('#ready-funding [name="method"]')){
    const form=event.target.form, entry=readyEntries(form.dataset.keys.split(','))[0];
    if(entry)form.elements.source.innerHTML=readyFundingOptions(entry,event.target.value);
    return;
  }
  if(event.target.dataset.invoiceSelect!==undefined){
    const index=Number(event.target.dataset.invoiceSelect);
    event.target.checked?invoiceSelection.add(index):invoiceSelection.delete(index);
    updateInvoiceSelectionUi();
  }
  if(event.target.dataset.paySelect!==undefined){
    event.target.checked?paymentSelection.add(event.target.dataset.paySelect):paymentSelection.delete(event.target.dataset.paySelect);
    render();
  }
  if(event.target.id==='payment-select-all'){
    const list=filteredPaymentItems().filter(entry=>entry.status!=='paid');
    const allChecked=list.length>0&&list.every(entry=>paymentSelection.has(entry.key));
    list.forEach(entry=>event.target.checked?paymentSelection.add(entry.key):paymentSelection.delete(entry.key));
    if(!list.length){toast('قلم قابل انتخابی در این فیلتر نیست.')}
    render();
  }
  if(event.target.id==='payment-kind'){paymentKind=event.target.value;render()}
  if(event.target.matches('[data-pay-item]'))updatePaymentTotal();
  if(event.target.id==='role-select'){paymentSelection.clear();invoiceSelection.clear();readySelection.clear();readyExpanded.clear();readyCompany='';detailTab='overview';paymentFilter='all';paymentKind='all';paymentQuery=''}
});
document.addEventListener('input',event=>{
  if(event.target.id==='payment-query'){
    paymentQuery=event.target.value;
    const caret=event.target.selectionStart;
    render();
    const input=document.querySelector('#payment-query');
    if(input){input.focus();input.setSelectionRange(caret,caret)}
  }
});

render=function(){oldRender();if(page==='access'&&permitted('access'))content.innerHTML=accessPage();if(page==='payments'&&permitted('payments'))content.innerHTML=paymentPage();if(page==='ready')content.querySelectorAll('[data-ready-partial]').forEach(input=>{input.indeterminate=true})};
render();
