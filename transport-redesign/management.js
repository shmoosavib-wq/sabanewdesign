const sampleDetails=[
  {serial:'A-41031',origin:'تهران',destination:'اصفهان',goods:'قطعات صنعتی',weight:28700,plate:'۱۲ ب ۳۴۵ ایران ۶۸',sourceWeight:'B-320',mobile:'۰۹۱۲•••۱۲۳۴'},
  {serial:'A-41032',origin:'بندرعباس',destination:'یزد',goods:'مواد معدنی',weight:24000,plate:'۲۱ ج ۷۸۹ ایران ۷۷',sourceWeight:'B-321',mobile:'۰۹۱۳•••۵۶۷۸'},
  {serial:'A-41033',origin:'تهران',destination:'شیراز',goods:'محصولات کشاورزی',weight:22000,plate:'۳۳ د ۲۴۵ ایران ۱۱',sourceWeight:'B-322',mobile:'۰۹۱۷•••۴۳۲۱'},
  {serial:'A-41034',origin:'تبریز',destination:'تهران',goods:'مواد اولیه',weight:26000,plate:'۴۴ س ۵۶۷ ایران ۲۲',sourceWeight:'B-323',mobile:'۰۹۱۴•••۷۶۵۴'},
  {serial:'A-41035',origin:'اصفهان',destination:'کرمان',goods:'کالای بسته‌بندی',weight:21000,plate:'۵۵ ص ۱۲۳ ایران ۳۳',sourceWeight:'B-324',mobile:'۰۹۱۱•••۱۲۳۴'},
  {serial:'A-41036',origin:'تهران',destination:'مشهد',goods:'لوازم خانگی',weight:29500,plate:'۶۶ ط ۴۵۶ ایران ۴۴',sourceWeight:'B-325',mobile:'۰۹۱۵•••۹۸۷۶'},
  {serial:'A-41037',origin:'شیراز',destination:'تهران',goods:'محصولات غذایی',weight:23500,plate:'۷۷ ع ۷۸۹ ایران ۵۵',sourceWeight:'B-326',mobile:'۰۹۱۶•••۴۵۶۷'},
  {serial:'A-41038',origin:'اصفهان',destination:'تهران',goods:'فولاد',weight:31200,plate:'۸۸ ف ۲۳۴ ایران ۶۶',sourceWeight:'B-327',mobile:'۰۹۱۸•••۷۸۹۰'},
  {serial:'A-41039',origin:'کرمان',destination:'بندرعباس',goods:'پسته',weight:19800,plate:'۹۹ ق ۵۶۷ ایران ۷۷',sourceWeight:'B-328',mobile:'۰۹۱۹•••۱۱۲۲'},
  {serial:'A-41040',origin:'تبریز',destination:'اصفهان',goods:'قطعات خودرو',weight:27400,plate:'۱۲ ک ۸۹۰ ایران ۸۸',sourceWeight:'B-329',mobile:'۰۹۱۲•••۳۳۴۴'},
  {serial:'A-41041',origin:'یزد',destination:'تهران',goods:'کاشی و سرامیک',weight:30600,plate:'۲۳ ل ۱۲۳ ایران ۹۹',sourceWeight:'B-330',mobile:'۰۹۱۳•••۵۵۶۶'},
  {serial:'A-41042',origin:'تهران',destination:'بندرعباس',goods:'کالای صادراتی',weight:25500,plate:'۳۴ م ۴۵۶ ایران ۱۰',sourceWeight:'B-331',mobile:'۰۹۱۴•••۷۷۸۸'},
  {serial:'A-41043',origin:'مشهد',destination:'تبریز',goods:'زعفران و خشکبار',weight:18200,plate:'۴۵ ن ۷۸۹ ایران ۲۰',sourceWeight:'B-332',mobile:'۰۹۱۵•••۹۹۰۰'},
  {serial:'A-41044',origin:'کرمان',destination:'شیراز',goods:'مواد معدنی',weight:29100,plate:'۵۶ و ۲۳۴ ایران ۳۰',sourceWeight:'B-333',mobile:'۰۹۱۶•••۱۲۱۲'},
  {serial:'A-41045',origin:'قم',destination:'تهران',goods:'محصولات شیمیایی',weight:22700,plate:'۶۷ ه ۵۶۷ ایران ۴۰',sourceWeight:'B-334',mobile:'۰۹۱۷•••۳۴۳۴'},
  {serial:'A-41046',origin:'اهواز',destination:'اصفهان',goods:'لوله و پروفیل',weight:33400,plate:'۷۸ ی ۸۹۰ ایران ۵۰',sourceWeight:'B-335',mobile:'۰۹۱۸•••۵۶۵۶'}
];
records.forEach((record,index)=>Object.assign(record,sampleDetails[index%sampleDetails.length]));
let advancedOpen=false;
const normalize=value=>String(value??'').replace(/[۰-۹]/g,digit=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)).replace(/[٠-٩]/g,digit=>'٠١٢٣٤٥٦٧٨٩'.indexOf(digit)).toLowerCase();
matches=function(record){return Object.entries(filters).every(([key,value])=>{if(!value)return true;const input=normalize(value);if(key==='status')return stage(record)===value;if(key==='dateFrom')return normalize(record.date)>=input;if(key==='dateTo')return normalize(record.date)<=input;if(key==='weightMin')return record.weight>=Number(input);if(key==='weightMax')return record.weight<=Number(input);return normalize(record[key]).includes(input)})};
const mainFields=[['id','شماره بارنامه'],['national','کد ملی راننده'],['company','باربری'],['owner','صاحب کالا']];
const advancedFields=[['serial','سریال بارنامه'],['plate','پلاک'],['origin','مبدأ'],['destination','مقصد'],['goods','نوع کالا'],['status','وضعیت بارنامه'],['method','روش پرداخت'],['dateFrom','از تاریخ صدور'],['dateTo','تا تاریخ صدور'],['weightMin','حداقل وزن (کیلوگرم)'],['weightMax','حداکثر وزن (کیلوگرم)']];
function filterField([key,label]){if(key==='status')return `<label>${label}<select name="${key}"><option value="">همه وضعیت‌ها</option>${stages.map(([id,name])=>`<option value="${id}" ${filters[key]===id?'selected':''}>${name}</option>`).join('')}</select></label>`;return `<label>${label}<input name="${key}" value="${safe(filters[key]||'')}" placeholder="${key.startsWith('date')?'۱۴۰۵/۰۹/۲۰':label}"></label>`}
waybills=function(){const title=stageNames[page]||({search:'جستجو بارنامه',rahdari:'بارنامه های راهداری'})[page], list=records.filter(record=>permitted(stage(record))&&(!stageNames[page]||stage(record)===page)&&matches(record)), active=Object.entries(filters).filter(([,value])=>value);return heading(title,page==='rahdari'?'داده آزمایشی؛ دریافت راهداری متصل نیست':'جست‌وجو و بررسی بارنامه‌ها')+`<div class="panel"><form id="filters"><div class="filter-grid">${mainFields.map(filterField).join('')}<div class="filter-actions"><button class="btn primary" type="submit">جستجو</button><button class="btn advanced-toggle" type="button" data-advanced aria-expanded="${advancedOpen}">فیلترهای بیشتر ${active.filter(([key])=>advancedFields.some(([field])=>field===key)).length?`(${number(active.filter(([key])=>advancedFields.some(([field])=>field===key)).length)})`:''} ⌄</button><button class="btn" type="button" data-action="clear-filters">حذف فیلتر ها</button></div></div><div class="advanced-filters ${advancedOpen?'':'hidden'}"><div class="advanced-intro"><strong>فیلترهای تکمیلی</strong><span>فیلدهای اصلی همیشه در دسترس می‌مانند.</span></div><div class="filter-grid">${advancedFields.map(filterField).join('')}</div></div></form><div class="active-filters">${active.map(([key,value])=>{const label=[...mainFields,...advancedFields].find(([field])=>field===key)?.[1]||key;return `<button data-remove-filter="${safe(key)}" aria-label="حذف فیلتر ${label}">${label}: ${safe(key==='status'?stageNames[value]:value)} ✕</button>`}).join('')}</div>${selected.size&&roles[role].pay?`<div class="selection"><strong>${number(selected.size)} بارنامه انتخاب شد</strong><span class="spacer"></span><button class="btn primary" data-action="bulk">بررسی پرداخت</button><button class="text-btn" data-action="clear-selection">لغو انتخاب</button></div>`:''}${table(list)}</div>`};
const earlierDashboard=dashboard;
dashboard=function(){
  const visibleRecords=records.filter(record=>permitted(stage(record))), total=visibleRecords.length, drivers=new Set(visibleRecords.map(r=>r.national)).size, companies=new Set(visibleRecords.map(r=>r.company)).size, owners=new Set(visibleRecords.map(r=>r.owner)).size;
  const counts=stages.filter(([key])=>permitted(key)).map(([key,name])=>({key,name,value:visibleRecords.filter(r=>stage(r)===key).length}));
  const countsMax=Math.max(1,...counts.map(x=>x.value));
  const dates=[...new Set(visibleRecords.map(r=>r.date))].sort();
  const maxDate=Math.max(1,...dates.map(date=>visibleRecords.filter(r=>r.date===date).length));
  const methods=[...new Set(visibleRecords.map(r=>r.method))].map(method=>({method,count:visibleRecords.filter(r=>r.method===method).length}));
  const financial=roles[role].pay;
  return `<div class="dashboard-welcome"><div><div class="eyebrow">داشبورد مدیریتی <span class="live-dot"></span> داده ساختگی</div><h1>نمای کلی ترنسپورت</h1><p>شاخص‌های بارنامه، ذی‌نفعان و روند پرداخت در یک نگاه</p></div><span class="date-pill">◷ آخرین بروزرسانی: نمونه</span></div>
  <div class="management-kpis">${[['بارنامه‌های قابل مشاهده',total],['رانندگان',drivers],['شرکت‌های باربری',companies],['صاحبان کالا',owners]].map(([label,value])=>`<div><span>${label}</span><strong>${number(value)}</strong><small>در داده ساختگی</small></div>`).join('')}</div>
  <div class="management-grid"><section class="surface chart-card trend-card"><div class="section-bar"><div><span class="section-kicker">روند صدور</span><h2>تعداد بارنامه‌ها</h2><p>بر اساس تاریخ صدور داده‌های نمونه</p></div><span class="chart-period">بازه نمونه</span></div><div class="trend-chart" role="img" aria-label="نمودار تعداد بارنامه‌ها بر اساس تاریخ صدور">${dates.map(date=>{const value=visibleRecords.filter(r=>r.date===date).length;return `<div class="trend-column"><strong>${number(value)}</strong><div class="trend-bar" style="height:${Math.max(8,value/maxDate*135)}px"></div><small>${safe(date.slice(5))}</small></div>`}).join('')}</div><div class="chart-foot">مجموع بارنامه‌های مجاز <strong>${number(total)} بارنامه</strong></div></section>
  <section class="surface chart-card"><div class="section-bar"><div><span class="section-kicker">ترکیب پرونده‌ها</span><h2>وضعیت بارنامه‌ها</h2><p>بر اساس وضعیت سهم اصلی راننده</p></div></div><div class="bar-chart">${counts.map(item=>`<button data-go="${item.key}"><span>${item.name}</span><i><b style="width:${item.value/countsMax*100}%"></b></i><strong>${number(item.value)}</strong></button>`).join('')}</div></section>
  <section class="surface chart-card"><div class="section-bar"><div><span class="section-kicker">تحلیل پرداخت</span><h2>روش‌های پرداخت</h2><p>ترکیب بارنامه‌ها در داده ساختگی</p></div></div>${financial?`<div class="method-chart"><div class="donut" style="--portion:${methods.length?methods[0].count/Math.max(total,1)*100:0}%"><span><strong>${number(total)}</strong><small>بارنامه</small></span></div><div class="method-legend">${methods.map((m,index)=>`<div><i class="method-color color-${index}"></i><span>${safe(m.method)}</span><strong>${number(m.count)}</strong></div>`).join('')}</div></div>`:'<div class="empty-state compact">برای مشاهده جزئیات مالی مجوز لازم است.</div>'}</section>
  <section class="surface chart-card"><div class="section-bar"><div><span class="section-kicker">حجم و ارزش</span><h2>خلاصه مدیریتی</h2><p>مبنای محاسبه: بارنامه‌های قابل مشاهده</p></div></div><div class="management-summary"><div><span>تعداد بارنامه</span><strong>${number(total)} <small>عدد</small></strong></div><div><span>مجموع وزن بارنامه</span><strong>${number(visibleRecords.reduce((sum,r)=>sum+r.weight,0))} <small>کیلوگرم</small></strong></div>${financial?`<div><span>جمع سهم اصلی رانندگان</span><strong>${number(visibleRecords.reduce((sum,r)=>sum+r.items[0].amount,0))} <small>ریال</small></strong></div>`:''}</div></section></div><p class="dashboard-disclaimer">همه اعداد و نمودارها از داده ساختگی محلی محاسبه شده‌اند؛ شاخص‌های نهایی و فیلتر دوره باید با داده واقعی و دسترسی کاربر تطبیق شوند.</p>`;
};

/* ---------- case tabs ---------- */
const previousDetailContent=detailContent;
const billIcons={
  document:'<path fill="#a2babc" d="M7 3h10l5 5v15H7z"/><path fill="#e4eff0" d="M5 2h10l5 5v14H5z"/><path fill="#c2d9da" d="M15 2v5h5z"/><path d="M8 11h8m-8 4h6"/>',
  cargo:'<path fill="#dfd0b5" d="m2 8 10-5 10 5-10 5z"/><path fill="#e9ddc6" d="M2 8v10l10 5V13z"/><path fill="#c8b89a" d="M22 8v10l-10 5V13z"/><path d="m7 5.5 10 5V14"/>',
  truck:'<path fill="#adc8ce" d="M2 5h13v13H2z"/><path fill="#dcebed" d="M2 5h13v3H2z"/><path fill="#c4d9dd" d="M15 9h4l4 5v4h-8z"/><path fill="#edf5f6" d="M17 10h2l2 4h-4z"/><circle fill="#738d93" cx="6" cy="18" r="2.6"/><circle fill="#738d93" cx="19" cy="18" r="2.6"/>',
  building:'<path fill="#afbbc9" d="m4 7 5-3h9v17H4z"/><path fill="#dce5ef" d="M4 7h11v14H4z"/><path fill="#c3cfde" d="M15 11h7v10h-7z"/><path d="M7 11h1m3 0h1m-5 4h1m3 0h1m6 0h1m-1 3h1"/>',
  drivers:'<circle fill="#b8c4d0" cx="16" cy="8" r="4"/><path fill="#afbeca" d="M23 20H10v-5a7 7 0 0 1 13 5z"/><circle fill="#deeaed" cx="9" cy="8" r="5"/><path fill="#c1d4da" d="M1 21v-1a8 8 0 0 1 16 0v1z"/>'
};
function billPlate(value){
  const parts=String(value||'').trim().match(/^([۰-۹٠-٩0-9]{2})\s+([آ-ی])\s+([۰-۹٠-٩0-9]{3})\s+ایران\s+([۰-۹٠-٩0-9]{2})$/);
  if(!parts)return safe(value||'ثبت نشده');
  const [,first,letter,last,region]=parts;
  return `<span class="bill-plate" role="img" aria-label="پلاک ${safe(value)}"><span class="bill-plate-mark" aria-hidden="true">IR</span><span class="bill-plate-number" aria-hidden="true">${first} <b>${letter}</b> ${last}</span><span class="bill-plate-region" aria-hidden="true"><small>ایران</small>${region}</span></span>`;
}
const billGroupTitle=(title,icon)=>`<h3><span class="bill-object-icon" aria-hidden="true"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke-linecap="round">${billIcons[icon]}</svg></span>${title}</h3>`;
const detailGroups=(title,fields,icon)=>`<section class="bill-object-card bill-object-${icon}">${billGroupTitle(title,icon)}<dl>${fields.map(([label,value,markup])=>`<div><dt>${label}</dt><dd>${markup??`<bdi>${safe(value??'—')}</bdi>`}</dd></div>`).join('')}</dl></section>`;
function overviewTab(record){
  const rate=record.rate??(record.weight>0?Math.round(calculateSettlement(record).gross/record.weight):null);
  const drivers=[[record.driver,record.national,record.mobile,'راننده اول']];
  if(record.secondDriver)drivers.push([record.secondDriver,record.secondNational,record.secondMobile,'راننده دوم']);
  return `<div class="bill-object-grid">
    <div class="bill-object-main">
    ${detailGroups('اطلاعات وسیله نقلیه',[['مبدا',record.origin],['مقصد',record.destination],['پلاک ناوگان',null,billPlate(record.plate)]],'truck')}
    ${detailGroups('اطلاعات عمومی',[['کالا',record.goods],['وزن',record.weight==null?null:`${number(record.weight)} کیلوگرم`],['تاریخ آپلود بارنامه',record.uploadDate],['نرخ (بر حسب کیلوگرم)',rate==null?null:`${number(rate)} ریال`]],'cargo')}
    <section class="bill-object-card bill-object-drivers">
      ${billGroupTitle('اطلاعات رانندگان','drivers')}
      <div class="bill-driver-scroll"><table aria-label="اطلاعات رانندگان"><thead><tr>${['نام راننده','کد ملی','موبایل','نقش'].map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${drivers.map(driver=>`<tr>${driver.map(value=>`<td><bdi>${safe(value||'—')}</bdi></td>`).join('')}</tr>`).join('')}</tbody></table></div>
    </section>
    </div>
    <div class="bill-object-context">
    ${detailGroups('اطلاعات بارنامه',[['شماره بارنامه',record.id],['سریال بارنامه',record.serial],['تاریخ صدور',record.date],['وضعیت',null,`<span class="bill-object-status">${safe(stageNames[stage(record)])}</span>`]],'document')}
    ${detailGroups('اطرافیان و ذینفعان',[['صاحب کالا',record.owner],['باربری',record.company]],'building')}
    </div>
  </div>`;
}
function invoiceLine(record,item,index){
  const meta=componentMeta(item.title);
  const selected=invoiceSelection.has(index);
  const selectable=roles[role].pay&&readyForPayment(record,item);
  return `<div class="invoice-line ${selected?'selected':''}" data-invoice-row="${index}">
    <span class="line-check">${selectable?`<input type="checkbox" data-invoice-select="${index}" ${selected?'checked':''} aria-label="انتخاب ${safe(item.title)}">`:`<span class="line-lock">${item.status==='paid'?'✓':'·'}</span>`}</span>
    <div class="line-desc">${componentIcon(item.title)}<div><strong>${safe(item.title)}${item.beneficiary?' · '+safe(item.beneficiary):''}</strong><small>${meta.hint}</small></div></div>
    <div class="line-status">${badge(item.status,true)}</div>
    <div class="line-amount"><strong>${number(item.amount)}</strong><small>ریال</small></div>
    <div class="line-action"></div>
  </div>`;
}
function invoicePayBox(record){
  if(canPrepare(record))return '<footer class="settlement-action-bar ops-submit-bar"><span>همه اقلام باز با هم به «آماده پرداخت» می‌روند.</span><button class="btn primary" data-action="review-preparation">ثبت تسویه</button></footer>';
  if(!roles[role].pay||!record.items.some(item=>readyForPayment(record,item)))return '';
  return '<footer class="settlement-action-bar"><div id="invoice-pay-count">اقلام پرداخت را انتخاب کنید.</div><button class="btn" data-action="detail-pay">بررسی همه اقلام آماده</button><button class="btn primary" data-action="invoice-review" disabled>بررسی اقلام انتخاب‌شده</button></footer>';
}
function deductionDraft(record,form){
  const weight=form.elements.lossWeight.valueAsNumber;
  const rate=record.rate;
  const suggested=rate&&Number.isFinite(weight)?weight*rate:null;
  const override=form.elements.lossAmount;
  const amount=override.value===''?suggested:override.valueAsNumber;
  const previous=record.deductions?.[Number(form.dataset.index)];
  const remainingWeight=record.weight==null?Infinity:record.weight-(record.deductions||[]).reduce((sum,item)=>sum+item.weight,0)+(previous?.weight||0);
  const available=record.items[0].amount+(previous?.amount||0);
  return (!Number.isFinite(weight)||Number.isInteger(weight)&&weight>0&&weight<=remainingWeight)&&Number.isSafeInteger(amount)&&amount>0&&amount<=available?{weight:Number.isFinite(weight)?weight:0,rate,amount,suggested,note:form.elements.note?.value.trim()||'',net:available-amount}:null;
}
function canEditSettlement(record){return canPrepare(record)}
function settlementChanged(record,title){
  recordLogs(record).unshift({type:'status',title,detail:'پیش‌فاکتور به‌روز شد',time:'همین حالا',actor:roles[role].label});
  invoiceSelection.clear();paymentSelection.clear();save();detail(record.id);
}
const commissionCatalog=[
  {name:'باربری نمونه',accounts:['IR000000000000000000000041']},
  {name:'باربری دوم نمونه',accounts:['IR000000000000000000000042']},
  {name:'صبابار',accounts:['IR000000000000000000000043','IR000000000000000000000044']}
];
const commissionShareTitle=share=>share.label||'کمیسیون '+share.beneficiary;
function commissionEditor(record,item,index){
  const {rule,gross}=calculateSettlement(record);
  const presets=rule.shares.map((share,key)=>`<option value="${key}">${safe(commissionShareTitle(share))}</option>`).join('');
  const companies=[...new Set([record.company,...commissionCatalog.map(company=>company.name),...rule.shares.map(share=>share.beneficiary),item?.beneficiary].filter(Boolean))];
  return `<form class="settlement-fields commission-editor" data-commission-index="${index}" data-mode="${item?.percent!=null?'percent':'amount'}">
    <label>عنوان کمیسیون<select name="preset"><option value="">کمیسیون دلخواه</option>${presets}</select></label>
    <label data-custom-commission>عنوان دلخواه<input name="label" required maxlength="100" value="${safe(item?.label||'')}"></label>
    <div class="commission-entry"><label>شرکت دریافت‌کننده<select name="beneficiary" required><option value="">انتخاب شرکت</option>${companies.map(name=>`<option ${name===item?.beneficiary?'selected':''}>${safe(name)}</option>`).join('')}</select></label>
    <div data-commission-account></div></div>
    <div class="commission-entry"><label>درصد<input name="percent" type="number" min="0" step="any" value="${item?.percent??''}"></label>
      <label>مبلغ کمیسیون (ریال)<input name="amount" required type="number" min="1" step="1" value="${item?.amount??''}"></label></div>
    <div class="commission-preview"><p class="ledger-lock">مبنای درصد: ${number(record.base??gross)} ریال</p><output aria-live="polite"></output></div>
    <div class="commission-buttons"><button class="btn primary" type="submit">${item?'ذخیره کمیسیون':'ثبت کمیسیون'}</button><button class="btn" type="button" data-action="close">انصراف</button></div>
  </form>`;
}
function commissionAccounts(record,beneficiary,existing){
  if(!beneficiary)return [];
  const accounts=new Map((commissionCatalog.find(company=>company.name===beneficiary)?.accounts||[]).map(account=>[account,{account,method:'پایا',verified:true}]));
  for(const method of payerAccounts(record).flatMap(source=>source.methods))
    for(const destination of destinationOptions(record,{beneficiary},method))accounts.set(destination.account,destination);
  if(existing?.beneficiary===beneficiary&&existing.destination?.account)accounts.set(existing.destination.account,existing.destination);
  if(!accounts.size&&beneficiary===record.company){
    const account=demoDefaultIban('commission:'+beneficiary);
    accounts.set(account,{account,method:'پایا',verified:true});
  }
  return [...accounts.values()];
}
function showCommissionAccounts(form,record,preferred){
  const accounts=commissionAccounts(record,form.elements.beneficiary.value);
  const selected=accounts.find(entry=>entry.account===preferred)||(accounts.length===1?accounts[0]:null);
  form.querySelector('[data-commission-account]').innerHTML=accounts.length===1?`<label>حساب مقصد<input name="account" readonly dir="ltr" value="${safe(selected.account)}"></label>`:
    accounts.length?`<label>حساب مقصد<select name="account" required><option value="">انتخاب حساب مقصد</option>${accounts.map(entry=>`<option ${entry===selected?'selected':''} value="${safe(entry.account)}">${safe(entry.method)} · ${safe(entry.account)}</option>`).join('')}</select></label>`:
    `<label>حساب مقصد<input name="account" required dir="ltr" pattern="IR[0-9]{24}" placeholder="IR…"></label>`;
}
function updateCommissionEditor(form,record){
  const fields=form.elements, base=record.base??calculateSettlement(record).gross;
  if(form.dataset.mode==='percent'){
    fields.amount.value=commissionAmount(record,'percent',fields.percent.valueAsNumber)??'';
  }else{
    const percent=base>0&&fields.amount.valueAsNumber>0?fields.amount.valueAsNumber/base*100:null;
    fields.percent.value=percent==null?'':Number(percent.toPrecision(8));
  }
  const amount=commissionAmount(record,'amount',fields.amount.valueAsNumber);
  form.querySelector('output').textContent=amount==null?'پیش‌نمایش: —':`پیش‌نمایش: ${number(amount)} ریال${fields.percent.value?' · '+number(Number(fields.percent.value))+'٪':''}`;
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-edit-commission]');
  if(!button)return;
  const record=records.find(entry=>entry.id===current);
  const index=Number(button.dataset.editCommission);
  const item=record?.items[index];
  if(!canEditSettlement(record)||(index!==-1&&(item?.title!=='کمیسیون'||item.status!=='working')))return;
  showModal(item?'ویرایش کمیسیون':'افزودن کمیسیون',commissionEditor(record,item,index));
  const form=modal.querySelector('[data-commission-index]');
  const preset=calculateSettlement(record).rule.shares.findIndex(share=>item&&share.beneficiary===item.beneficiary&&(!item.label||item.label===commissionShareTitle(share)));
  if(preset>=0){
    form.elements.preset.value=String(preset);
    form.elements.label.value=commissionShareTitle(calculateSettlement(record).rule.shares[preset]);
    form.querySelector('[data-custom-commission]').hidden=true;
  }else if(item&&!item.label)form.elements.label.value='کمیسیون '+(item.beneficiary||'');
  showCommissionAccounts(form,record,item?.destination?.account);
  updateCommissionEditor(form,record);
});
document.addEventListener('input',event=>{
  const form=event.target.form;
  if(!form?.classList.contains('commission-editor')||!['amount','percent'].includes(event.target.name))return;
  const record=records.find(entry=>entry.id===current);
  if(record){form.dataset.mode=event.target.name;updateCommissionEditor(form,record)}
});
document.addEventListener('change',event=>{
  const form=event.target.form;
  if(!form?.classList.contains('commission-editor')||!['preset','beneficiary'].includes(event.target.name))return;
  const record=records.find(entry=>entry.id===current);
  if(!record)return;
  if(event.target.name==='preset'){
    const share=calculateSettlement(record).rule.shares[event.target.value];
    form.querySelector('[data-custom-commission]').hidden=Boolean(share);
    form.elements.label.value=share?commissionShareTitle(share):'';
    form.elements.beneficiary.value=share?.beneficiary||'';
    form.dataset.mode=share?'percent':'amount';
    form.elements.percent.value=share?.percent??'';
    form.elements.amount.value='';
    showCommissionAccounts(form,record,share?.destination?.account||commissionAccounts(record,share?.beneficiary)[0]?.account);
  }else{
    if(form.elements.preset.value){form.elements.preset.value='';form.querySelector('[data-custom-commission]').hidden=false}
    showCommissionAccounts(form,record);
  }
  updateCommissionEditor(form,record);
});
function routingFields(record,item,method){
  const destinations=destinationOptions(record,item,method);
  return `<label>حساب مقصد<select name="account" required><option value="">${destinations.length?'انتخاب حساب موجود':'حساب سازگار موجود نیست'}</option>${destinations.map(account=>`<option value="${safe(account.account)}" ${item.destination?.method===method&&item.destination.account===account.account?'selected':''}>${safe(account.account)}${account.used?' · قبلاً استفاده شده':''}</option>`).join('')}<option value="new">افزودن حساب</option></select></label>
    <label hidden>شناسه حساب جدید<input name="newAccount" dir="ltr" maxlength="34" placeholder="${method==='پایا'?'IR…':'شماره حساب'}"></label>`;
}
function destinationEditor(record,item,index){
  const destination=item.destination||{};
  const locked=!canRoute(record,item);
  const sources=payerAccounts(record);
  const source=sources.find(account=>account.id===item.source?.id)||sources.find(account=>account.preferred);
  const methodChoice=destination.method||(index===0&&source?.methods.includes(record.method)?record.method:'');
  const summary=destination.method?`${safe(destination.method)} · <bdi>${safe(destination.account)}</bdi>`:'روش پرداخت و حساب مقصد';
  const fields=locked?`<p>${safe(item.source?.payer||payerFor(record).name)} · ${safe(item.source?.label||'مبدأ ثبت نشده')} · ${summary}</p>`:`<form class="settlement-fields" data-destination-index="${index}">
      <div class="routing-party"><span>پرداخت‌کنندهٔ حقوقی</span><strong>${safe(payerFor(record).name)}</strong></div>
      <label>حساب مبدأ<select name="source" required>${sources.map(account=>`<option value="${account.id}" ${source?.id===account.id?'selected':''}>${safe(account.label)}${account.preferred?' · پیش‌فرض':''}</option>`).join('')}</select></label>
      <label>روش پرداخت<select name="method" required><option value="">انتخاب روش</option>${(source?.methods||[]).map(method=>`<option ${methodChoice===method?'selected':''}>${method}</option>`).join('')}</select></label>
      <div class="settlement-fields" data-routing-fields>${methodChoice?routingFields(record,item,methodChoice):''}</div>
      <button class="btn" type="submit">ذخیره اطلاعات پرداخت</button>
    </form>`;
  return index===0?`<div class="payment-destination routing-visible">${fields}</div>`:`<details class="payment-destination"><summary>${item.title==='کمیسیون'?(locked?'جزئیات پرداخت':'تنظیم حساب مقصد و روش پرداخت'):summary}</summary>${fields}</details>`;
}
function driverSettlement(record){
  const item=record.items[0];
  const recipient=item.recipient;
  const editable=canPrepare(record);
  const holder=item.destination?.account?(item.destination.holderName||(item.destination.verified?recipientName(record,item):null)):null;
  return `<section class="settlement-block" aria-labelledby="driver-settlement-title">
    <div class="settlement-block-head"><div><h3 id="driver-settlement-title">تسویه سهم راننده</h3><dl class="ops-driver-identity"><div><dt>راننده بارنامه</dt><dd>${safe(record.driver)}</dd></div>${recipient?`<div><dt>دریافت‌کننده سهم</dt><dd>${safe(recipientName(record,item))}</dd></div>`:''}<div><dt>صاحب حساب مقصد</dt><dd>${safe(holder||'هنوز مشخص نشده')}</dd></div></dl></div><strong class="driver-net">${number(item.amount)} ریال</strong></div>
    ${recipient?.kind==='third'?`<p class="recipient-proof">رضایت‌نامه: ${safe(recipient.consent)}${recipient.attachments?.length?' · ضمائم: '+recipient.attachments.map(safe).join('، '):''}</p>`:''}
    ${editable?`<div class="ledger-actions"><button class="btn" data-recipient="second">${record.secondDriver?'ویرایش راننده دوم':'افزودن راننده دوم'}</button>${record.secondIdentity&&recipient?.kind!=='second'?'<button class="text-btn" data-recipient="use-second">انتخاب راننده دوم برای پرداخت</button>':''}<button class="btn" data-recipient="third">${recipient?.kind==='third'?'ویرایش شخص ثالث':'افزودن شخص ثالث'}</button>${recipient?'<button class="text-btn" data-recipient="primary">بازگشت به راننده اصلی</button>':''}</div>`:''}
    ${record.secondDriver?`<p class="recipient-proof">راننده دوم بارنامه: ${safe(record.secondDriver)}</p>`:''}
    ${destinationEditor(record,item,0)}
    ${invoiceLine(record,item,0)}
  </section>`;
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-recipient]');
  if(!button)return;
  const record=records.find(entry=>entry.id===current);
  const item=record?.items[0];
  if(!canPrepare(record))return;
  const kind=button.dataset.recipient;
  if(kind==='primary'){
    delete item.recipient;delete item.destination;
    settlementChanged(record,'دریافت‌کننده به راننده اصلی برگشت');
    return;
  }
  if(kind==='use-second'&&record.secondIdentity){
    item.recipient={...record.secondIdentity,kind:'second'};delete item.destination;
    settlementChanged(record,'راننده دوم برای پرداخت انتخاب شد؛ حساب مقصد را تعیین کنید');return;
  }
  const previous=kind==='second'?record.secondIdentity:item.recipient?.kind==='third'?item.recipient:null;
  const existing=[...new Map(records.filter(entry=>entry.company===record.company&&entry.national&&entry.national!==record.national&&entry.driver).map(entry=>[entry.national,entry])).values()];
  const field=(key,label,attrs='')=>`<label>${label}<input name="${key}" required ${attrs} value="${safe(previous?.[key]||'')}"></label>`;
  showModal(kind==='second'?'افزودن یا ویرایش راننده دوم':'تعیین شخص ثالث',`<form class="settlement-fields ops-form" id="recipient-form" data-kind="${kind}">
    ${kind==='second'?`<label>راننده موجود<select name="existingDriver"><option value="">ورود دستی اطلاعات</option>${existing.map(entry=>`<option value="${safe(entry.id)}">${safe(entry.driver)} · ${safe(entry.national)}</option>`).join('')}</select></label>`:''}
    ${field('national','کد ملی','inputmode="numeric" maxlength="10"')}
    ${kind==='third'?field('birthDate','تاریخ تولد شمسی','inputmode="numeric" placeholder="۱۳۶۵/۰۳/۲۱" maxlength="10"'):''}
    ${field('firstName','نام','maxlength="60"')}${field('lastName','نام خانوادگی','maxlength="60"')}
    ${field('mobile','شماره موبایل','inputmode="tel" maxlength="11"')}
    ${kind==='third'?`
    <label>فایل رضایت‌نامه<input name="consentFile" type="file" accept=".pdf,image/*" ${previous?.consentFile?'':'required'}></label>
    <label>مدارک شخص ثالث<input name="attachments" type="file" multiple accept=".pdf,image/*" ${previous?.attachments?.length?'':'required'}></label>
    <p class="ledger-lock">${previous?.consentFile?`رضایت‌نامه ثبت‌شده: ${safe(previous.consentFile)} · `:''}در دمو فقط نام فایل‌ها ثبت می‌شود.</p>`:'<p class="ledger-lock">ثبت راننده دوم، مقصد پرداخت را تغییر نمی‌دهد.</p>'}
    <button class="btn primary" type="submit">${kind==='second'?'ثبت راننده دوم':'ثبت شخص ثالث به‌عنوان دریافت‌کننده'}</button><button class="btn" type="button" data-action="close">انصراف</button>
  </form>`);
});
document.addEventListener('change',event=>{
  if(event.target.name==='existingDriver'&&event.target.form?.id==='recipient-form'){
    const target=records.find(entry=>entry.id===event.target.value);
    const fields=event.target.form.elements;
    const [firstName='',...lastName]=(target?.driver||'').split(' ');
    Object.assign(fields.firstName,{value:firstName});
    fields.lastName.value=lastName.join(' ');fields.national.value=target?.national||'';fields.mobile.value=target?.mobile||'';
    return;
  }
  const form=event.target.closest('[data-destination-index]');
  if(!form)return;
  if(['source','method'].includes(event.target.name)){
    const record=records.find(entry=>entry.id===current);
    const item=record?.items[Number(form.dataset.destinationIndex)];
    if(!item)return;
    if(event.target.name==='source'){
      const source=payerAccounts(record).find(account=>account.id===event.target.value);
      const method=form.elements.method.value;
      form.elements.method.innerHTML='<option value="">انتخاب روش</option>'+(source?.methods||[]).map(option=>`<option ${option===method?'selected':''}>${option}</option>`).join('');
    }
    const method=form.elements.method.value;
    form.querySelector('[data-routing-fields]').innerHTML=method?routingFields(record,item,method):'';
  }
  if(event.target.name==='account'){
    const input=form.elements.newAccount;
    input.required=event.target.value==='new';
    input.parentElement.hidden=!input.required;
    if(input.required)input.focus();
  }
});
function settlementBreakdown(record,editable=true){
  const {rule,commissions,legacyDeductions,gross,net}=calculateSettlement(record);
  const canEdit=editable&&canEditSettlement(record);
  return `<section class="settlement-breakdown">
    <h4>مبنای محاسبه</h4><p>${safe(record.owner)} · ${safe(rule.contract)}${record.base?` · کرایه پایه ${number(record.base)} ریال`:''}</p>
    <dl class="settlement-ledger"><div class="ledger-gross"><dt>مبلغ کل بارنامه</dt><dd>${number(gross)} ریال</dd></div>
    ${commissions.map(item=>`<div><dt>کمیسیون ${safe(item.beneficiary)}${item.percent!=null?` · ${number(item.percent)}٪`:''}
    ${canEdit&&item.status==='working'?`<div class="ledger-actions"><button class="mini-action" data-edit-commission="${record.items.indexOf(item)}">ویرایش کمیسیون</button><form data-commission-index="${record.items.indexOf(item)}"><button class="mini-action" type="submit" value="remove">حذف کمیسیون</button></form></div>`:canEdit?'<small class="ledger-lock">ویرایش و حذف فقط برای کمیسیون پیش‌نویس ممکن است.</small>':''}
    </dt><dd>− ${number(item.amount)} ریال</dd></div>`).join('')}
    ${legacyDeductions.map(item=>`<div><dt>کسورات ثبت‌شده</dt><dd>− ${number(item.amount)} ریال</dd></div>`).join('')}
    ${(record.deductions||[]).map((item,index)=>`<div><dt>کسری بار${item.weight?' · '+number(item.weight)+' کیلوگرم':''} ${canEdit?`<button class="text-btn" data-edit-deduction="${index}">ویرایش</button><button class="text-btn" data-remove-deduction="${index}">حذف</button>`:''}</dt><dd>− ${number(item.amount)} ریال</dd></div>`).join('')}
    ${record.items.filter(item=>item.kind==='small').map(item=>`<div><dt>${safe(item.title)}</dt><dd>− ${number(item.amount)} ریال</dd></div>`).join('')}
    ${record.methodFee?`<div><dt>کارمزد روش پرداخت</dt><dd>− ${number(record.methodFee)} ریال</dd></div>`:''}
    <div class="ledger-net"><dt><strong>خالص سهم راننده</strong></dt><dd><strong>${number(net)} ریال</strong></dd></div></dl>
    ${editable&&!canEdit?'<p>ویرایش کمیسیون و کسری در مرحلهٔ «در انتظار عملیات» و با دسترسی کارشناس عملیات انجام می‌شود.</p>':''}
  </section>`;
}
let deductionTrigger;
function openDeductionEditor(record,index,trigger){
  deductionTrigger=trigger;
  const previous=record.deductions?.[index];
  showModal(previous?'ویرایش کسری بار':'افزودن کسری بار',`<form id="deduction-form" class="settlement-fields" data-index="${index}"><label>وزن کسری (کیلوگرم)<input name="lossWeight" type="number" min="1" step="1" value="${previous?.weight??''}"></label>
    <label>مبلغ کسری (ریال) · تغییر دستی<input name="lossAmount" type="number" min="1" step="1" placeholder="مبلغ پیشنهادی" value="${previous?.amount??''}"></label>
    <label>یادداشت اختیاری<input name="note" maxlength="160" value="${safe(previous?.note||'')}"></label><output id="deduction-preview" aria-live="polite">${record.rate?`نرخ مبنا: ${number(record.rate)} ریال/کیلوگرم`:'نرخ مبنا ثبت نشده؛ مبلغ کسری را وارد کنید.'}</output>
    <button class="btn" type="button" data-calculate-deduction>محاسبه تغییر</button>
    <button class="btn primary" type="submit" disabled>${previous?'ذخیره کسری':'ثبت کسری'}</button>
    <button type="button" class="btn" data-action="close">انصراف</button></form>`);
  modal.closest('.modal')?.classList.add('settlement-editor');
}
document.addEventListener('input',event=>{
  const form=event.target.closest('#deduction-form');
  if(!form)return;
  delete form.dataset.calculated;
  form.querySelector('[type="submit"]').disabled=true;
  form.querySelector('output').textContent='برای دیدن مبلغ و خالص جدید، «محاسبه تغییر» را بزنید.';
});
document.addEventListener('click',event=>{
  if(event.target.closest('[data-action="close"]')&&deductionTrigger&&overlay.classList.contains('hidden')){
    deductionTrigger.focus();
    deductionTrigger=null;
  }
  const edit=event.target.closest('[data-edit-deduction],[data-remove-deduction]');
  if(edit){
    const record=records.find(entry=>entry.id===current);
    if(!canEditSettlement(record))return;
    if(edit.dataset.removeDeduction!==undefined){
      const index=Number(edit.dataset.removeDeduction);
      if(!record.deductions?.[index])return;
      record.gross=calculateSettlement(record).gross;
      record.deductions.splice(index,1);
      record.items[0].amount=calculateSettlement(record).net;
      settlementChanged(record,'کسری بار حذف شد');
    }else{
      openDeductionEditor(record,Number(edit.dataset.editDeduction),edit);
    }
    return;
  }
  const button=event.target.closest('[data-calculate-deduction]');
  if(!button)return;
  const form=button.form;
  if(!form.reportValidity())return;
  const record=records.find(entry=>entry.id===current);
  const draft=deductionDraft(record,form);
  if(draft)form.dataset.calculated=JSON.stringify(draft);
  form.querySelector('[type="submit"]').disabled=!draft;
  form.querySelector('output').textContent=draft?`${draft.suggested==null?'':`پیشنهاد وزن × نرخ: ${number(draft.suggested)} ریال · `}مبلغ ثبت: ${number(draft.amount)} ریال · خالص بعد از ثبت: ${number(draft.net)} ریال`:'وزن و مبلغ معتبر وارد کنید.';
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&deductionTrigger&&overlay.classList.contains('hidden')){
    deductionTrigger.focus();
    deductionTrigger=null;
  }
});
document.addEventListener('submit',event=>{
  const form=event.target;
  if(form.id==='recipient-form'){
    event.preventDefault();
    const record=records.find(entry=>entry.id===current);
    const item=record?.items[0];
    if(!canPrepare(record))return;
    const kind=form.dataset.kind;
    const read=key=>form.elements[key]?.value.trim()||'';
    const digits=value=>value.replace(/[۰-۹٠-٩]/g,char=>String(char.charCodeAt(0)%16));
    const firstName=read('firstName'),lastName=read('lastName'),name=`${firstName} ${lastName}`;
    const national=digits(read('national')),mobile=digits(read('mobile')),birthDate=digits(read('birthDate'));
    if(!firstName||!lastName||!/^\d{10}$/.test(national)||!/^09\d{9}$/.test(mobile)){toast('نام، نام خانوادگی، کد ملی ۱۰ رقمی و موبایل معتبر را وارد کنید.');return}
    if(national===record.national){toast('کد ملی باید با راننده اصلی متفاوت باشد.');return}
    if(kind==='third'&&!/^\d{4}\/(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])$/.test(birthDate)){toast('تاریخ تولد شمسی را به شکل سال/ماه/روز وارد کنید.');return}
    const identity={name,firstName,lastName,national,mobile};
    if(kind==='second'){
      record.secondIdentity=identity;record.secondDriver=name;record.secondNational=national;
      if(item.recipient?.kind==='second'){
        if(item.recipient.national===national)item.recipient={...identity,kind};
        else{delete item.recipient;delete item.destination}
      }
      settlementChanged(record,'راننده دوم بارنامه ثبت شد');return;
    }
    const files=Array.from(form.elements.attachments?.files||[],file=>file.name);
    const sameRecipient=item.recipient?.kind===kind&&item.recipient?.national===national&&item.recipient?.birthDate===birthDate;
    const attachments=files.length?files:sameRecipient?item.recipient.attachments||[]:[];
    const consentFile=form.elements.consentFile?.files[0]?.name||(sameRecipient?item.recipient.consentFile:null);
    if(!consentFile||!attachments.length){toast('فایل رضایت‌نامه و مدارک شخص ثالث را ثبت کنید.');return}
    if(!sameRecipient)delete item.destination;
    item.recipient={...identity,kind,birthDate,consent:consentFile,consentFile,attachments};
    settlementChanged(record,'شخص ثالث و مستندات رضایت ثبت شد');
    return;
  }
  if(form.dataset.commissionIndex!==undefined||form.dataset.destinationIndex!==undefined){
    event.preventDefault();
    const record=records.find(entry=>entry.id===current);
    if(!record)return;
    if(form.dataset.destinationIndex!==undefined){
      const item=record.items[Number(form.dataset.destinationIndex)];
      const method=form.elements.method.value;
      const choice=form.elements.account?.value;
      const account=(choice==='new'?form.elements.newAccount.value:choice||'').trim().replace(/\s/g,'').toUpperCase();
      if(!canRoute(record,item)||!isPayable(item)||!paymentMethods.includes(method))return;
      if(!(method==='پایا'?/^IR[0-9]{24}$/:/^[0-9]{4,24}$/).test(account)){toast('برای پایا شبا و برای حساب به حساب شماره حساب وارد کنید.');return}
      const source=payerAccounts(record,method).find(option=>option.id===form.elements.source?.value);
      if(!source){toast('حساب مبدأ را انتخاب کنید.');return}
      const key=destinationKey(record,item);
      const accounts=demoDestinations[key]??=[];
      if(choice!=='new'&&!destinationOptions(record,item,method).some(option=>option.account===account)){toast('حساب مقصد معتبر نیست.');return}
      if(choice==='new'&&!accounts.some(option=>option.method===method&&option.account===account)){
        accounts.push({method,account});
        localStorage.setItem('saba-demo-destinations',JSON.stringify(demoDestinations));
      }
      item.destination={method,account,verified:true,holderName:recipientName(record,item)};
      item.source=source;
      if(item===record.items[0]&&canPrepare(record)){
        record.gross=calculateSettlement(record).gross;
        record.methodFee=demoMethodFees[method]||0;
        record.items[0].amount=calculateSettlement(record).net;
      }
      settlementChanged(record,`مقصد «${item.title}» ذخیره شد`);
      return;
    }
    if(!canEditSettlement(record))return;
    const index=Number(form.dataset.commissionIndex);
    const existing=record.items[index];
    if(index!==-1&&(existing?.title!=='کمیسیون'||existing.status!=='working'))return;
    if(event.submitter?.value==='remove'){
      if(!existing)return;
      record.gross=calculateSettlement(record).gross;
      record.items.splice(index,1);
      if(index>0&&paymentSelection.size)paymentSelection.clear();
      record.items[0].amount=calculateSettlement(record).net;
      settlementChanged(record,'کمیسیون حذف شد');
      return;
    }
    const beneficiary=form.elements.beneficiary.value.trim();
    const mode=form.dataset.mode;
    const percent=mode==='percent'?form.elements.percent.valueAsNumber:undefined;
    const amount=commissionAmount(record,mode,mode==='percent'?percent:form.elements.amount.valueAsNumber);
    const label=form.elements.label.value.trim();
    const account=form.elements.account.value.trim().toUpperCase();
    const accounts=commissionAccounts(record,beneficiary,existing);
    const destination=accounts.find(entry=>entry.account===account)||(!accounts.length&&/^IR[0-9]{24}$/.test(account)?{account,method:'پایا',verified:false}:null);
    if(!beneficiary||!label||!destination||amount==null||amount>=record.items[0].amount+(existing?.amount||0)){
      toast('ذی‌نفع، مبلغ یا درصد کمیسیون معتبر نیست.');return;
    }
    const item={title:'کمیسیون',label,beneficiary,percent,amount,status:'working',destination};
    item.source=payerAccounts(record,destination.method).find(source=>source.id===existing?.source?.id)||payerAccounts(record,destination.method).find(source=>source.preferred)||payerAccounts(record,destination.method)[0];
    record.gross=calculateSettlement(record).gross;
    if(existing)record.items[index]=item;else record.items.push(item);
    record.items[0].amount=calculateSettlement(record).net;
    settlementChanged(record,existing?'کمیسیون ویرایش شد':'کمیسیون اضافه شد');
    return;
  }
  if(event.target.id!=='deduction-form')return;
  event.preventDefault();
  const record=records.find(entry=>entry.id===current);
  if(!canEditSettlement(record))return;
  const draft=deductionDraft(record,event.target);
  if(!draft||event.target.dataset.calculated!==JSON.stringify(draft)){toast('ابتدا تغییر را محاسبه کنید.');return}
  const index=Number(form.dataset.index);
  record.gross=calculateSettlement(record).gross;
  record.deductions??=[];
  if(index>=0&&record.deductions[index])record.deductions[index]=draft;else record.deductions.push(draft);
  record.items[0].amount=calculateSettlement(record).net;
  deductionTrigger=null;
  settlementChanged(record,index>=0?'کسری بار ویرایش شد':'کسری بار ثبت شد');
  content.querySelector('[data-edit-deduction="-1"]')?.focus({preventScroll:true});
});

function operationsInvoice(record){
  const {gross}=calculateSettlement(record);
  const commissionBase=record.base??gross;
  const displayedRate=record.rate>0?record.rate:record.weight>0?gross/record.weight:null;
  const section=(seq,title,action,body)=>`<section class="ops-section"><header><span class="ops-step">${seq}</span><h3>${title}</h3>${action}</header>${body}</section>`;
  const add=(key,label)=>`<button class="btn ops-add" ${key}><span aria-hidden="true">+</span> ${label}</button>`;
  const table=(label,headers,rows)=>rows.length?`<div class="ops-table-wrap"><table class="ops-table" aria-label="${label}"><thead><tr>${headers.map(header=>`<th scope="col">${header}</th>`).join('')}</tr></thead><tbody>${rows.map(cells=>`<tr>${cells.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'';
  const amount=item=>`<strong class="ops-amount">${number(item.amount)}</strong>`;
  const account=item=>item.destination?.account?`<bdi class="ops-account">${safe(item.destination.account)}</bdi><small>${safe(item.destination.method||'')}</small>`:'<span class="ops-pending">ثبت نشده</span>';
  const commissions=record.items.flatMap((item,index)=>item.title==='کمیسیون'? [[
    `<strong>${safe(item.label||('کمیسیون '+(item.beneficiary||'').trim()))}</strong><small>${safe(item.beneficiary||'دریافت‌کننده تعیین نشده')}</small>`,
    item.percent!=null?`${number(item.percent)}٪`:commissionBase>0?`${number(item.amount/commissionBase*100)}٪`:'—',amount(item),
    account(item),
    item.status==='working'?`<div class="ops-table-actions"><button class="text-btn" data-edit-commission="${index}">ویرایش</button><form data-commission-index="${index}"><button class="text-btn" type="submit" value="remove">حذف</button></form></div>`:badge(item.status,true)
  ]]:[]);
  const deductions=(record.deductions||[]).map((item,index)=>[
    `<strong>${item.auto?'کسری قراردادی':'کسری دستی'}</strong>`,
    item.weight?number(item.weight):'—',amount(item),safe(item.note||'—'),
    `<div class="ops-table-actions"><button class="text-btn" data-edit-deduction="${index}">ویرایش</button><button class="text-btn" data-remove-deduction="${index}">حذف</button></div>`
  ]);
  const small=record.items.flatMap((item,index)=>item.kind==='small'? [[
    `<strong>${safe(item.title)}</strong>`,safe(item.recipient?.name||item.destination?.holderName||'ثبت نشده'),account(item),amount(item),
    item.status==='working'?`<div class="ops-table-actions"><button class="text-btn" data-ops-small="${index}">ویرایش</button><button class="text-btn" data-ops-remove="${index}">حذف</button></div>`:badge(item.status,true)
  ]]:[]);
  return `<div class="ops-facts">${[['شماره بارنامه',record.id],['وزن بار',record.weight?number(record.weight)+' کیلوگرم':'—'],[record.rate>0?'نرخ هر کیلو':'نرخ محاسباتی هر کیلو',displayedRate!=null?number(Math.round(displayedRate))+' ریال':'—'],['صاحب کالا',record.owner],['شرکت باربری',record.company]].map(([label,value])=>`<div><span>${label}</span><strong>${safe(value)}</strong></div>`).join('')}</div>
  <div class="ops-layout"><div class="ops-work">
    ${section('۰۱','مقصد سهم راننده','',driverSettlement(record))}
    ${commissions.length?section('۰۲','کمیسیون و حق کارگزاری','',table('کمیسیون‌ها',['عنوان و دریافت‌کننده','درصد','مبلغ (ریال)','حساب مقصد','اقدام'],commissions)):''}
    ${deductions.length?section('۰۳','کسری بار','',table('کسری‌ها',['نوع کسری','وزن (کیلوگرم)','مبلغ (ریال)','یادداشت','اقدام'],deductions)):''}
    ${small.length?section('۰۴','پرداخت خرد','',table('پرداخت‌های خرد',['عنوان پرداخت','نام دریافت‌کننده','حساب مقصد','مبلغ (ریال)','اقدام'],small)):''}
    <div class="ops-section ops-entry-actions">${add('data-edit-commission="-1"','افزودن کمیسیون')}${add('data-edit-deduction="-1"','افزودن کسری')}${add('data-ops-small="-1"','افزودن پرداخت خرد')}</div>
    <section class="ops-section ops-unload"><div><strong>اطلاعات تخلیه</strong><p class="ops-muted">تاریخ تخلیه: <bdi>${safe(record.unloadDate||'ثبت نشده')}</bdi>${record.unloadWeight!=null?' · وزن تخلیه: '+number(record.unloadWeight)+' کیلوگرم':''}</p></div><button class="btn" data-ops-unload>${record.unloadDate?'ویرایش تخلیه':'ثبت تخلیه'}</button></section>
  </div><div class="ops-invoice-track"><aside class="ops-invoice"><header><span>صبابار / تسویه بارنامه</span><h2>پیش‌صورتحساب</h2><small>بارنامه ${safe(record.id)} · مبالغ به ریال</small></header><div class="ops-invoice-body">${settlementBreakdown(record,false)}<button class="text-btn" data-doc-preview="receipt">پیش‌نمایش چاپی</button></div></aside></div></div>
  ${invoicePayBox(record)}`;
}
const operationsToday=()=>new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn',{year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const demoMethodFees={'پایا':950000,'حساب به حساب':0};
const smallDemoPeople={'1111111111':'علی رضایی (نمونه)','2222222222':'مریم احمدی (نمونه)'};
function demoDefaultIban(key){
  const seed=Array.from(key).reduce((total,char)=>(total*31+char.charCodeAt(0))>>>0,0);
  return 'IR'+String(10000000000+seed).padStart(24,'0');
}
function smallRecipient(record,values){
  if(values.recipientType==='driver')return {kind:'small-driver',name:record.driver,national:record.national};
  if(values.recipientType==='owner'&&record.owner)return {kind:'small-owner',name:record.owner};
  if(values.recipientType!=='person')return null;
  const national=normalize(values.national);
  const name=smallDemoPeople[national]||records.find(entry=>entry.national===national&&entry.company===record.company)?.driver;
  return name?{kind:'small-person',name,national}:null;
}
function smallAccounts(record,recipient){
  if(!recipient)return [];
  const key=destinationKey(record,{recipient});
  const accounts=(demoDestinations[key]||[]).filter(entry=>entry.method==='پایا');
  if(accounts.some(entry=>entry.preferred)||(!['small-driver','small-owner'].includes(recipient.kind)&&accounts.length))return accounts;
  if(!['small-driver','small-owner'].includes(recipient.kind))return [];
  if(accounts.length)return accounts.map((entry,index)=>index===0?{...entry,preferred:true}:entry);
  return [{account:demoDefaultIban(key),method:'پایا',preferred:true}];
}
function renderSmallAccounts(form,record,preferred){
  const recipient=smallRecipient(record,Object.fromEntries(new FormData(form)));
  const accounts=smallAccounts(record,recipient);
  const selected=accounts.find(entry=>entry.account===preferred)||accounts.find(entry=>entry.preferred)||accounts[0];
  form.querySelector('[data-small-account]').innerHTML=recipient?`<p class="ops-muted">دریافت‌کننده: <strong>${safe(recipient.name)}</strong></p><label>حساب مقصد<select name="existingAccount" required>${accounts.map(entry=>`<option value="${safe(entry.account)}" ${entry===selected?'selected':''}>${safe(entry.account)}${entry.preferred?' · پیش‌فرض':''}</option>`).join('')}<option value="new" ${accounts.length?'':'selected'}>افزودن حساب جدید</option></select></label><div data-small-new></div>`:
    /^\d{10}$/.test(normalize(form.elements.national.value))?'<p class="ops-muted" role="status">این کد ملی در داده‌های آزمایشی پیدا نشد.</p>':'';
  renderSmallInquiry(form);
}
function renderSmallInquiry(form){
  const area=form.querySelector('[data-small-new]');
  if(!area)return;
  area.innerHTML=form.elements.existingAccount.value==='new'?'<label>شبای جدید<input name="account" required dir="ltr" placeholder="شناسه نمونه"></label><button class="btn" type="button" data-small-inquiry>استعلام حساب آزمایشی</button><output aria-live="polite"></output><label class="ops-check" hidden><input type="checkbox" name="confirmed"> تأیید نام صاحب حساب</label>':'';
  delete form.dataset.inquired;
}
document.addEventListener('input',event=>{
  const form=event.target.form;
  if(form?.id!=='ops-small-form'||event.target.name!=='national')return;
  const record=records.find(entry=>entry.id===current);
  if(canPrepare(record))renderSmallAccounts(form,record);
});
document.addEventListener('change',event=>{
  const form=event.target.form;
  if(form?.id!=='ops-small-form')return;
  const record=records.find(entry=>entry.id===current);
  if(!canPrepare(record))return;
  if(event.target.name==='recipientType'){
    const person=form.elements.recipientType.value==='person';
    form.querySelector('[data-small-national]').hidden=!person;
    form.elements.national.disabled=!person;
    renderSmallAccounts(form,record);
  }else if(event.target.name==='existingAccount')renderSmallInquiry(form);
});
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-small-inquiry]');
  if(!button)return;
  const form=button.form;
  const record=records.find(entry=>entry.id===current);
  if(!canPrepare(record))return;
  const values=Object.fromEntries(new FormData(form));
  const recipient=smallRecipient(record,values);
  const account=normalize(values.account).trim().toUpperCase();
  const output=form.querySelector('output');
  form.elements.confirmed.checked=false;
  form.elements.confirmed.closest('label').hidden=true;
  delete form.dataset.inquired;
  if(!recipient||!account){
    output.textContent='برای استعلام آزمایشی، یک شناسه حساب وارد کنید.';return;
  }
  form.dataset.inquired=account;
  output.textContent='نتیجه آزمایشی استعلام: '+recipient.name;
  form.elements.confirmed.closest('label').hidden=false;
});
function refreshOperations(record,title){
  record.items[0].amount=calculateSettlement(record).net;
  settlementChanged(record,title);
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-ops-unload],[data-ops-small],[data-ops-remove],[data-ops-edit]');
  if(!button)return;
  const record=records.find(entry=>entry.id===(button.dataset.opsEdit||current));
  if(!canPrepare(record))return;
  if(button.dataset.opsEdit){
    current=record.id;
    showModal('ویرایش اطلاعات بارنامه',`<form class="settlement-fields ops-form" id="ops-edit-form">${[['date','تاریخ صدور'],['id','شماره بارنامه'],['serial','سریال بارنامه'],['weight','وزن بار (کیلوگرم)'],['base','مبلغ پایه (ریال)'],['gross','مبلغ کل بار (ریال)'],['plate','پلاک'],['goods','کالا'],['company','باربری'],['owner','صاحب کالا'],['origin','مبدأ'],['destinationCity','مقصد']].map(([key,label])=>`<label>${label}<input name="${key}" ${key==='id'||key==='company'?'readonly':''} ${['weight','base','gross'].includes(key)?'type="number" min="0" required':''} value="${safe(key==='gross'?calculateSettlement(record).gross:record[key]??'')}"></label>`).join('')}<button class="btn primary">ثبت تغییرات</button></form>`);
    return;
  }
  if(button.hasAttribute('data-ops-unload')){
    showModal('ثبت اطلاعات تخلیه',`<form class="settlement-fields ops-form" id="ops-unload-form"><label>تاریخ تخلیه (شمسی)<input name="unloadDate" required pattern="[0-9]{4}/[0-9]{2}/[0-9]{2}" value="${safe(record.unloadDate||operationsToday())}"></label><label>وزن تخلیه (کیلوگرم) · اختیاری<input type="number" name="unloadWeight" min="1" value="${record.unloadWeight??''}"></label><button class="btn primary">ثبت تخلیه</button></form>`);
    return;
  }
  if(button.dataset.opsRemove!==undefined){
    const index=Number(button.dataset.opsRemove);
    if(record.items[index]?.kind!=='small'||record.items[index].status!=='working')return;
    record.gross=calculateSettlement(record).gross;
    record.items.splice(index,1);refreshOperations(record,'پرداخت خرد حذف شد');return;
  }
  const index=Number(button.dataset.opsSmall);
  const item=record.items[index];
  const type=item?.recipient?.kind?.replace('small-','')||'driver';
  showModal(item?'ویرایش پرداخت خرد':'ثبت پرداخت خرد',`<form class="settlement-fields small-payment-form" id="ops-small-form" data-index="${index}"><label>دریافت‌کننده<select name="recipientType">${[['driver','راننده بارنامه'],['owner','صاحب کالا'],['person','شخص دیگر با کد ملی']].map(([key,label])=>`<option value="${key}" ${type===key?'selected':''}>${label}</option>`).join('')}</select></label>
  <label data-small-national ${type==='person'?'':'hidden'}>کد ملی<input name="national" inputmode="numeric" maxlength="10" placeholder="نمونه: ۱۱۱۱۱۱۱۱۱۱" value="${safe(type==='person'?item.recipient.national:'')}" ${type==='person'?'':'disabled'}></label><div data-small-account></div>
  <label>عنوان پرداخت<select name="title">${['پیش‌کرایه','هزینه مسیر','پرداخت خرد'].map(title=>`<option ${item?.title===title?'selected':''}>${title}</option>`).join('')}</select></label><label>مبلغ (ریال)<input required type="number" min="1" name="amount" value="${item?.amount??''}"></label><button class="btn primary">ثبت پرداخت خرد</button></form>`);
  renderSmallAccounts(modal.querySelector('#ops-small-form'),record,item?.destination?.account);
});
document.addEventListener('submit',event=>{
  const form=event.target;
  if(!['ops-unload-form','ops-small-form','ops-edit-form'].includes(form.id))return;
  event.preventDefault();
  const record=records.find(entry=>entry.id===current);
  if(!canPrepare(record))return;
  const values=Object.fromEntries(new FormData(form));
  record.gross=calculateSettlement(record).gross;
  if(form.id==='ops-small-form'){
    const amount=Number(values.amount);
    const index=Number(form.dataset.index);
    const recipient=smallRecipient(record,values);
    const account=values.existingAccount==='new'?normalize(values.account).trim().toUpperCase():values.existingAccount;
    const known=smallAccounts(record,recipient).some(entry=>entry.account===account);
    if(!recipient||!Number.isSafeInteger(amount)||amount<=0||!known&&(!values.confirmed||!account||form.dataset.inquired!==account)){
      toast('دریافت‌کننده و حساب معتبر را مشخص و نتیجه استعلام را تأیید کنید.');return;
    }
    const item={kind:'small',title:values.title,amount,status:'working',recipient,destination:{method:'پایا',account,verified:true},source:payerAccounts(record,'پایا').find(source=>source.id===record.items[0].source?.id)||payerAccounts(record,'پایا').find(source=>source.preferred)};
    if(!known){
      (demoDestinations[destinationKey(record,item)]??=[]).push(item.destination);
      localStorage.setItem('saba-demo-destinations',JSON.stringify(demoDestinations));
    }
    if(index>=0&&record.items[index]?.kind==='small'&&record.items[index].status==='working')record.items[index]=item;
    if(index<0)record.items.push(item);
    refreshOperations(record,'قلم پرداخت خرد ثبت شد');return;
  }
  if(form.id==='ops-edit-form'){
    const {weight,base,gross,date,serial,plate,goods,owner,origin,destinationCity}=values;
    Object.assign(record,{weight:Number(weight),base:Number(base),gross:Number(gross),date,serial,plate,goods,owner,origin,destinationCity});
    record.route=[origin,destinationCity].filter(Boolean).join(' ← ');
    for(const item of record.items)if(item.title==='کمیسیون'&&item.status==='working'&&item.percent!=null)item.amount=Math.round(record.base*item.percent/100);
  }else{
    record.unloadDate=values.unloadDate;
    record.unloadWeight=values.unloadWeight?Number(values.unloadWeight):null;
  }
  const rule=record.shortageRule;
  record.deductions=(record.deductions||[]).filter(item=>!item.auto);
  if(rule&&record.unloadWeight!=null&&!record.deductions.some(item=>!item.auto)){
    const weight=Math.max(0,record.weight-record.unloadWeight);
    const chargeable=Math.max(0,weight-rule.allowed);
    if(chargeable)record.deductions.push({weight,amount:chargeable*rule.rate,auto:true,note:`${number(rule.allowed)} کیلوگرم معاف · ${number(chargeable)} کیلوگرم مشمول`});
  }
  overlay.classList.add('hidden');
  if(form.id==='ops-edit-form'&&!content.querySelector('.settlement-page')){record.items[0].amount=calculateSettlement(record).net;save();render();toast('اطلاعات بارنامه ویرایش شد');return}
  refreshOperations(record,form.id==='ops-edit-form'?'اطلاعات بارنامه ویرایش شد':'اطلاعات تخلیه ثبت شد');
});

function invoiceTab(record){
  if(canPrepare(record))return operationsInvoice(record);
  const parties=[['راننده',record.driver,record.national],['باربری',record.company,'']];
  return `<div class="invoice-layout">
    <section class="proforma">
      <div class="proforma-watermark">پیش‌فاکتور</div>
      <header class="proforma-head">
        <div class="proforma-brand"><span class="brand-mark">ص</span><div><strong>صبابار</strong><small>ترنسپورت و تسویه بارنامه</small></div></div>
        <div class="proforma-title"><span>صورتحساب اجزای پرداخت</span><h3>بارنامه ${safe(record.id)}</h3><small>پیش‌فاکتور آنلاین · داده آزمایشی</small></div>
        <div class="proforma-meta"><div><span>شماره</span><strong>${safe(record.id)}</strong></div><div><span>تاریخ</span><strong>${record.date}</strong></div><div><span>وضعیت</span>${badge(stage(record))}</div></div>
      </header>
      <div class="proforma-parties">${parties.map(([label,name,meta])=>`<div><span>${label}</span><strong>${safe(name)}</strong><small>${safe(meta)}</small></div>`).join('')}
      <div class="proforma-deduction"><div><span>کسری بار</span><strong>${number((record.deductions||[]).reduce((sum,item)=>sum+item.amount,0))} ریال</strong></div>${canEditSettlement(record)?'<button class="btn" data-edit-deduction="-1">افزودن کسری</button>':''}</div></div>
      ${canEditSettlement(record)?'<div class="proforma-foot"><button class="btn" data-edit-commission="-1">+ افزودن کمیسیون</button></div>':''}
      ${settlementBreakdown(record)}
      <div class="proforma-foot"><div class="proforma-actions"><button class="btn" data-doc-preview="receipt">پیش‌نمایش چاپی</button></div></div>
    </section>
    <div class="settlement-stack">
      ${driverSettlement(record)}
      <section class="settlement-block invoice-lines" aria-label="پرداخت کمیسیون و سایر اقلام">
        <div class="settlement-block-head"><h3>پرداخت کمیسیون و سایر اقلام</h3></div>
        <div class="invoice-line-head"><span></span><span>شرح جزء پرداخت</span><span>وضعیت</span><span>مبلغ</span><span>اقدام</span></div>
        ${record.items.map((item,index)=>index&&isPayable(item)?`${invoiceLine(record,item,index)}<div class="settlement-row-options">${destinationEditor(record,item,index)}</div>`:'').join('')}
      </section>
    </div>
    ${invoicePayBox(record)}
  </div>`;
}
detailContent=function(record){
  if(detailTab==='overview')return overviewTab(record);
  if(detailTab==='invoice')return invoiceTab(record);
  return previousDetailContent(record);
};

document.addEventListener('click',event=>{const button=event.target.closest('button');if(!button)return;if(button.hasAttribute('data-advanced')){const form=button.closest('form');filters=Object.fromEntries(new FormData(form));advancedOpen=!advancedOpen;render()}if(button.dataset.removeFilter){delete filters[button.dataset.removeFilter];render()}});
render();

/* deep links for demo screenshots: #page=payments&tab=tracking or #case=1001001&tab=invoice */
try{
  const params=new URLSearchParams(location.hash.replace(/^#/,''));
  const wantedRole=params.get('role');
  if(wantedRole&&roles[wantedRole])role=wantedRole;
  const wantedPage=params.get('page');
  if(wantedPage&&permitted(wantedPage)){
    page=wantedPage;
    if(wantedPage==='payments'&&params.get('tab')==='tracking')paymentTab='tracking';
    render();
  }
  const wantedCase=params.get('case');
  if(wantedCase&&records.some(record=>record.id===wantedCase)){
    const wantedTab=params.get('tab');
    detailTab=['overview','invoice','statement','operations','activity'].includes(wantedTab)?wantedTab:'overview';
    detail(wantedCase);
  }
}catch(error){console.warn('deep link',error)}
