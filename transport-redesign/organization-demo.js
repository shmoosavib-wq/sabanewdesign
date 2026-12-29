const orgDemoKey='saba-org-admin-v1';
const orgPermissions=[
  ['بارنامه','search','مشاهده و جستجو'],['بارنامه','working','مشاهده در انتظار عملیات'],['بارنامه','import','بارگذاری اکسل'],['بارنامه','rahdari','مشاهده راهداری'],['بارنامه','rahdari-import','انتقال بارنامه راهداری'],['بارنامه','edit-waybill','ویرایش بارنامه'],['بارنامه','delete-waybill','حذف تکی'],['بارنامه','delete-bulk','حذف گروهی'],['بارنامه','export-waybill','خروجی بارنامه'],
  ['عملیات تسویه','unload','ثبت و ویرایش تخلیه'],['عملیات تسویه','commission-add','افزودن کمیسیون'],['عملیات تسویه','commission-edit','ویرایش کمیسیون'],['عملیات تسویه','commission-delete','حذف کمیسیون'],['عملیات تسویه','deduction','ثبت و ویرایش کسری'],['عملیات تسویه','small-payment','ثبت و ویرایش پرداخت خرد'],['عملیات تسویه','recipient','راننده دوم و شخص ثالث'],['عملیات تسویه','attachment','مدیریت ضمائم'],['عملیات تسویه','inquiry','استعلام حساب'],['عملیات تسویه','settlement','ثبت نهایی تسویه'],
  ['آماده پرداخت','ready','مشاهده آماده پرداخت'],['آماده پرداخت','pay','تأیید تکی'],['آماده پرداخت','pay-bulk','تأیید گروهی'],['آماده پرداخت','source-edit','تغییر مبدأ و روش پرداخت'],['آماده پرداخت','return','بازگشت به عملیات'],
  ['پیگیری مالی','queue','مشاهده صف پرداخت'],['پیگیری مالی','paid','مشاهده بایگانی'],['پیگیری مالی','suspended','مشاهده معلق'],['پیگیری مالی','resolve','رفع تعلیق'],['پیگیری مالی','payment-log','مشاهده لاگ پرداخت'],
  ['اطلاعات پایه','parties','مشاهده سازمان‌ها و اشخاص'],['اطلاعات پایه','party-edit','تعریف و ویرایش سازمان'],['اطلاعات پایه','driver-view','مشاهده رانندگان'],['اطلاعات پایه','accounts','مشاهده حساب‌ها'],['اطلاعات پایه','account-add','افزودن حساب'],['اطلاعات پایه','account-edit','ویرایش حساب'],['اطلاعات پایه','account-disable','غیرفعال‌سازی حساب'],['اطلاعات پایه','contracts','مشاهده قراردادها'],['اطلاعات پایه','contract-edit','تعریف و ویرایش قرارداد'],['اطلاعات پایه','contract-disable','غیرفعال‌سازی قرارداد'],
  ['مدیریت و گزارش','reports','مشاهده گزارش‌ها'],['مدیریت و گزارش','reports-export','خروجی گزارش'],['مدیریت و گزارش','dashboard','داشبورد مدیریتی'],['مدیریت و گزارش','access','مشاهده کاربران و نقش‌ها'],['مدیریت و گزارش','role-edit','تعریف و ویرایش نقش'],['مدیریت و گزارش','member-edit','افزودن و ویرایش عضویت'],['مدیریت و گزارش','access-log','مشاهده تاریخچه دسترسی']
];
const orgState=JSON.parse(localStorage.getItem(orgDemoKey)||'null')||{
  organizations:[...new Set([...records.flatMap(record=>[record.company,record.owner]),...Object.values(demoPayers).map(payer=>payer.name),'صبابار'])].filter(Boolean).map((name,index)=>({id:'org-'+index,name:numericSafe(name),national:'',activities:[records.some(record=>record.company===name)?'باربری':'صاحب کالا'],active:true})),
  roles:[],members:[],fees:[{id:'fee-1',org:'',provider:'فین‌تک',method:'پایا',mode:'fixed',amount:950000,active:true},{id:'fee-2',org:'',provider:'تومان',method:'خودکار',mode:'fixed',amount:500000,active:true}],
  inactiveAccounts:[]
};
function numericSafe(value){return String(value??'')}
const orgId=()=>crypto.randomUUID();
const orgSave=()=>localStorage.setItem(orgDemoKey,JSON.stringify(orgState));
const orgById=id=>orgState.organizations.find(org=>org.id===id);
const orgRoleById=id=>orgState.roles.find(entry=>entry.id===id);
const orgOption=(value,label,selected)=>`<option value="${safe(value)}" ${value===selected?'selected':''}>${safe(label)}</option>`;
const orgOptions=(selected='',all=false)=>(all?orgOption('','همه سازمان‌ها',selected):'')+orgState.organizations.filter(org=>org.active).map(org=>orgOption(org.id,org.name,selected)).join('');
const orgStatus=active=>`<span class="badge ${active?'paid':'suspended'}">${active?'فعال':'غیرفعال'}</span>`;
const orgSearch=placeholder=>`<input class="plain-input" id="org-demo-filter" placeholder="${placeholder}" aria-label="${placeholder}">`;
const orgAction=(title,action,id='')=>`<button class="text-btn" data-org-action="${action}" data-org-id="${safe(id)}">${title}</button>`;
const orgDrivers=()=>[...new Map(records.filter(record=>record.national).map(record=>[record.national,{national:record.national,name:record.driver,smart:record.smartNumber||'',mobile:record.mobile||''}])).values()].map(driver=>({...driver,trips:records.filter(record=>record.national===driver.national).length}));
const orgAccountEntries=person=>(demoDestinations[person]||[]).filter(account=>!orgState.inactiveAccounts.includes(person+'|'+account.account));
const orgAccountColumns=key=>['حساب به حساب','پایا'].map(method=>orgAccountEntries(key).filter(account=>account.method===method).map(account=>`<bdi dir="ltr" class="org-account-line">${safe(account.account)}</bdi>`).join('')||'—');
const orgDriverQuery=driver=>[driver.name,driver.national,driver.smart,driver.mobile,...(demoDestinations['driver:'+driver.national]||[]).map(account=>account.account)].join(' ');
const oldDestinationOptions=destinationOptions;
destinationOptions=function(record,item,method){
  const key=destinationKey(record,item);
  return oldDestinationOptions(record,item,method).filter(account=>!orgState.inactiveAccounts.includes(key+'|'+account.account));
};
if(!orgState.roles.length){
  for(const org of orgState.organizations){
    for(const [name,permissions] of [['مدیر سازمان',['access','parties','accounts','contracts','reports']],['کارشناس عملیات',['search','working','rahdari','suspended']],['مسئول مالی',['search','ready','pay','queue','paid','suspended','reports']]]){
      orgState.roles.push({id:orgId(),org:org.id,name,permissions,active:true});
    }
  }
  const first=orgState.organizations[0], initialRole=orgState.roles.find(entry=>entry.org===first.id);
  if(first&&initialRole)orgState.members.push({id:orgId(),org:first.id,role:initialRole.id,name:'مدیر نمونه',national:'0000000000',mobile:'09120000000',active:true});
  orgSave();
}
let orgTab='organizations',orgAccessTab='roles',orgSelected=orgState.organizations[0]?.id||'';
function orgTable(headers,rows){return `<div class="table-wrap"><table class="workflow-table"><thead><tr>${headers.map(label=>`<th>${label}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.join(''):`<tr><td colspan="${headers.length}" class="empty">رکوردی ثبت نشده است.</td></tr>`}</tbody></table></div>`;}
function orgRow(cells,query=''){return `<tr data-org-row="${safe(query)}">${cells.map(cell=>`<td>${cell}</td>`).join('')}</tr>`;}
function orgTabs(entries,current){return `<div class="tabs">${entries.map(([id,label])=>`<button class="tab ${current===id?'active':''}" data-org-action="tab" data-org-id="${id}">${label}</button>`).join('')}</div>`;}
function orgPanel(toolbar,body){return `<div class="panel"><div class="toolbar">${toolbar}</div>${body}</div>`;}
parties=function(){
  const tabs=orgTabs([['organizations','سازمان‌ها'],['drivers','رانندگان']],orgTab);
  const isAdmin=role==='admin';
  const toolbar=orgSearch(orgTab==='drivers'?'نام، کد ملی، شماره هوشمند، حساب یا شبا':'جستجوی سازمان')+'<span class="toolbar-spacer"></span>'+ (orgTab==='organizations'&&isAdmin?orgAction('+ افزودن سازمان','edit-org'):'');
  const body=orgTab==='drivers'?orgTable(['راننده','کد ملی','شماره هوشمند','تعداد سفر در دمو','شماره حساب','شبا','اقدام'],orgDrivers().map(driver=>orgRow([safe(driver.name),safe(driver.national),safe(driver.smart||'—'),number(driver.trips),...orgAccountColumns('driver:'+driver.national),orgAction('مدیریت حساب‌ها','driver-accounts',driver.national)],orgDriverQuery(driver)))):orgTable(['نام سازمان','شناسه ملی','نوع فعالیت','وضعیت','اقدام'],orgState.organizations.map(org=>orgRow([safe(org.name),safe(org.national||'—'),safe(org.activities.join('، ')),orgStatus(org.active),orgAction('حساب‌ها','org-accounts',org.id)+' '+(isAdmin?orgAction('ویرایش','edit-org',org.id)+' '+orgAction('کاربران و نقش‌ها','org-access',org.id):'')],org.name+' '+org.national)));
  return heading('سازمان‌ها و اشخاص','اطلاعات هویتی و حساب‌های مشترک')+tabs+orgPanel(toolbar,body);
};
accessPage=function(){
  const tabs=orgTabs([['roles','نقش‌ها'],['members','کاربران']],orgAccessTab);
  const toolbar=`<label>سازمان <select id="org-access-company">${orgOptions(orgSelected)}</select></label>`+orgSearch('جستجو')+'<span class="toolbar-spacer"></span>'+orgAction(orgAccessTab==='roles'?'+ تعریف نقش':'+ افزودن کاربر',orgAccessTab==='roles'?'edit-role':'edit-member');
  const rows=orgAccessTab==='roles'?orgTable(['نقش','تعداد مجوز','اعضای فعال','وضعیت','اقدام'],orgState.roles.filter(entry=>entry.org===orgSelected).map(entry=>orgRow([safe(entry.name),number(entry.permissions.length),number(orgState.members.filter(member=>member.role===entry.id&&member.active).length),orgStatus(entry.active),orgAction('ویرایش','edit-role',entry.id)],entry.name))):orgTable(['نام','کد ملی','موبایل','نقش','وضعیت','اقدام'],orgState.members.filter(member=>member.org===orgSelected).map(member=>orgRow([safe(member.name),safe(member.national),safe(member.mobile),safe(orgRoleById(member.role)?.name||'—'),orgStatus(member.active),orgAction('ویرایش','edit-member',member.id)],member.name+' '+member.national)));
  return heading('کاربران و نقش‌ها','مدیریت عضویت و مجوز در محدوده سازمان')+tabs+orgPanel(toolbar,rows);
};
function orgFeePage(){
  return heading('تعرفه کارمزد صبابار','درآمد صبابار به تفکیک پرداخت‌یار و سازمان')+orgPanel(orgSearch('جستجوی تعرفه')+'<span class="toolbar-spacer"></span>'+ (role==='admin'?orgAction('+ افزودن تعرفه','edit-fee'):''),orgTable(['پرداخت‌یار','روش','سازمان','تعرفه','اعتبار','وضعیت','اقدام'],orgState.fees.map(fee=>orgRow([safe(fee.provider),safe(fee.method),safe(orgById(fee.org)?.name||'همه سازمان‌ها'),number(fee.amount)+(fee.mode==='percent'?'٪':' ریال'),safe([fee.start,fee.end].filter(Boolean).join(' تا ')||'بدون محدودیت'),orgStatus(fee.active),role==='admin'?orgAction('ویرایش','edit-fee',fee.id):'—'],fee.provider+' '+fee.method+' '+(orgById(fee.org)?.name||'همه سازمان‌ها')))));
}
const orgPreviousRender=render;
render=function(){
  orgPreviousRender();
  const management=document.querySelector('nav[aria-label="مدیریت"]');
  for(const [key,label] of [['parties','سازمان‌ها و اشخاص'],['access','کاربران و نقش‌ها'],['settings','تعرفه کارمزد']]){
    const button=management?.querySelector(`[data-go="${key}"]`);
    if(button){const icon=button.querySelector('span')?.outerHTML||'';button.innerHTML=icon+' '+label;}
  }
  if(page==='settings')content.innerHTML=orgFeePage();
  if(page==='accounts')content.innerHTML=heading('حساب‌های بانکی','انتخاب صاحب حساب برای مدیریت')+orgPanel(orgSearch('جستجوی مالک')+'<span class="toolbar-spacer"></span>',orgTable(['مالک','نوع','حساب‌ها','اقدام'],[...orgState.organizations.map(org=>orgRow([safe(org.name),'حقوقی',number(orgAccountEntries('party:'+org.name).length),orgAction('مدیریت','org-accounts',org.id)],org.name)),...orgDrivers().map(driver=>orgRow([safe(driver.name),'حقیقی',number(orgAccountEntries('driver:'+driver.national).length),orgAction('مدیریت','driver-accounts',driver.national)],driver.name))]));
};
const orgInput=(label,name,value='',type='text',required=false,attrs='')=>`<label>${label}<input name="${name}" type="${type}" value="${safe(value??'')}" ${required?'required':''} ${attrs}></label>`;
const orgCheck=(label,name,checked=true)=>`<label class="org-check"><input type="checkbox" name="${name}" ${checked?'checked':''}> ${label}</label>`;
function orgForm(title,kind,id,body){
  showModal(title,`<form id="org-demo-form" data-kind="${kind}" data-id="${safe(id)}"><div class="org-form-grid">${body}</div><p class="import-error" data-org-error role="alert"></p></form>`,'<button class="btn primary" type="submit" form="org-demo-form">ذخیره تغییرات</button>');
  if(kind==='role')modal.closest('.modal')?.classList.add('wide-modal');
}
function orgEdit(kind,id){
  if(role!=='admin')return;
  if(kind==='org'){
    const entry=orgById(id)||{};
    orgForm(id?'ویرایش سازمان':'تعریف سازمان',kind,id,orgInput('نام حقوقی','name',entry.name,'text',true)+orgInput('شناسه ملی','national',entry.national,'text',true)+`<fieldset class="org-wide"><legend>انواع فعالیت</legend>${['باربری','صاحب کالا','لجستیک'].map(activity=>`<label class="org-check"><input type="checkbox" name="activity" value="${activity}" ${entry.activities?.includes(activity)?'checked':''}> ${activity}</label>`).join('')}</fieldset>`+orgCheck('فعال','active',entry.active!==false));
  }
  if(kind==='role'){
    const entry=orgRoleById(id)||{};
    orgForm(id?'ویرایش نقش':'تعریف نقش',kind,id,orgInput('عنوان نقش','name',entry.name,'text',true)+orgCheck('فعال','active',entry.active!==false)+`<div class="org-wide"><p class="subtext">سازمان: ${safe(orgById(orgSelected)?.name||'')} · مجوزهای این نقش به صورت آزمایشی ذخیره می‌شوند.</p><div class="org-role-matrix">${[...new Set(orgPermissions.map(permission=>permission[0]))].map(group=>`<fieldset><legend>${group}</legend><label class="org-check org-group-check"><input type="checkbox" data-org-group> انتخاب همه اقدامات این بخش</label><div class="org-permissions">${orgPermissions.filter(permission=>permission[0]===group).map(([,key,label])=>`<label class="org-check"><input type="checkbox" name="permission" value="${key}" ${entry.permissions?.includes(key)?'checked':''}> ${label}</label>`).join('')}</div></fieldset>`).join('')}</div></div>`);
  }
  if(kind==='member'){
    const entry=orgState.members.find(member=>member.id===id)||{};
    const parts=(entry.name||'').split(' ');
    const assigned=entry.roleIds||[entry.role].filter(Boolean);
    orgForm(id?'ویرایش عضویت':'افزودن کاربر',kind,id,
      '<h3 class="org-wide">مشخصات فردی</h3>'+
      orgInput('نام','firstName',entry.firstName||parts[0],'text',true,'autocomplete="given-name"')+
      orgInput('نام خانوادگی','lastName',entry.lastName||parts.slice(1).join(' '),'text',true,'autocomplete="family-name"')+
      orgInput('کد ملی','national',entry.national,'text',true,'inputmode="numeric" maxlength="10" dir="ltr"')+
      orgInput('شماره موبایل','mobile',entry.mobile,'tel',true,'autocomplete="tel" dir="ltr"')+
      '<h3 class="org-wide">اطلاعات ورود</h3>'+
      orgInput('نام کاربری','username',entry.username||entry.national,'text',true,'autocomplete="username" dir="ltr"')+
      (id?'<p class="org-wide subtext">رمز عبور قبلی در این فرم نمایش داده نمی‌شود.</p>':`<label>رمز اولیه<span class="org-password"><input name="password" type="password" required autocomplete="new-password" minlength="8" dir="ltr"><button type="button" class="text-btn" data-org-password>نمایش</button></span></label><p class="org-wide subtext">کاربر در اولین ورود رمز اولیه را تغییر می‌دهد. رمز واردشده در دمو ذخیره نمی‌شود.</p>`)+
      '<h3 class="org-wide">دسترسی سازمانی</h3>'+
      `<label>سازمان<input value="${safe(orgById(orgSelected)?.name||'')}" readonly></label><div class="contract-multi"><span>نقش‌ها</span><details><summary>${safe(assigned.map(roleId=>orgRoleById(roleId)?.name).filter(Boolean).join('، ')||'انتخاب نقش‌ها')}</summary><div class="contract-choices">${orgState.roles.filter(entryRole=>entryRole.org===orgSelected&&entryRole.active).map(entryRole=>`<label><input type="checkbox" name="roleIds" value="${safe(entryRole.id)}" ${assigned.includes(entryRole.id)?'checked':''}> ${safe(entryRole.name)}</label>`).join('')}</div></details></div>`+
      orgCheck('عضویت فعال','active',entry.active!==false));
  }
  if(kind==='fee'){
    const entry=orgState.fees.find(fee=>fee.id===id)||{};
    orgForm(id?'ویرایش تعرفه':'تعریف تعرفه صبابار',kind,id,`<label>سازمان<select name="org">${orgOptions(entry.org||'',true)}</select></label><label>پرداخت‌یار<select name="provider">${['فین‌تک','تومان'].map(value=>orgOption(value,value,entry.provider)).join('')}</select></label><label>قابلیت پرداخت<select name="method">${(entry.provider==='تومان'?['خودکار']:['پایا','حساب به حساب']).map(value=>orgOption(value,value,entry.method)).join('')}</select></label><label>نوع تعرفه<select name="mode">${orgOption('fixed','مبلغ ثابت (ریال)',entry.mode)}${orgOption('percent','درصد',entry.mode)}</select></label>`+orgInput('مقدار','amount',entry.amount,'number',true)+orgInput('شروع اعتبار','start',entry.start,'date')+orgInput('پایان اعتبار','end',entry.end,'date')+orgCheck('فعال','active',entry.active!==false));
  }
}
let orgAccountContext=null;
function orgShowAccounts(key,title){
  orgAccountContext={key,title};
  const entries=demoDestinations[key]||[];
  showModal('حساب‌های '+title,`<div class="toolbar"><strong>${safe(title)}</strong><span class="toolbar-spacer"></span>${orgAction('+ افزودن حساب / شبا','add-account')}</div>`+orgTable(['شماره حساب','شبا','وضعیت','اقدام'],entries.map(entry=>orgRow([entry.method==='حساب به حساب'?`<bdi dir="ltr">${safe(entry.account)}</bdi>`:'—',entry.method==='پایا'?`<bdi dir="ltr">${safe(entry.account)}</bdi>`:'—',orgStatus(!orgState.inactiveAccounts.includes(key+'|'+entry.account)),orgAction('ویرایش','edit-account',entry.account)+' '+orgAction(orgState.inactiveAccounts.includes(key+'|'+entry.account)?'فعال‌سازی':'غیرفعال‌سازی','toggle-account',entry.account)]))));
  modal.closest('.modal')?.classList.add('wide-modal');
}
function orgEditAccount(id){
  const account=(demoDestinations[orgAccountContext.key]||[]).find(entry=>entry.account===id);
  orgForm(id?'ویرایش حساب':'افزودن حساب','account',id,orgInput('شبا یا شماره حساب','account',account?.account,'text',true)+`<label>نوع شناسه<select name="method">${orgOption('پایا','شبا',account?.method)}${orgOption('حساب به حساب','شماره حساب',account?.method)}</select></label><p class="org-wide subtext">استعلام و ثبت در این محیط آزمایشی است.</p>`);
}
document.addEventListener('click',event=>{
  const passwordToggle=event.target.closest('[data-org-password]');
  if(passwordToggle){
    const input=passwordToggle.parentElement.querySelector('input');
    input.type=input.type==='password'?'text':'password';
    passwordToggle.textContent=input.type==='password'?'نمایش':'پنهان';
    return;
  }
  const button=event.target.closest('[data-org-action]');
  if(!button)return;
  const action=button.dataset.orgAction,id=button.dataset.orgId;
  if(action==='tab'){if(page==='access')orgAccessTab=id;else orgTab=id;render();}
  if(action==='org-access'&&role==='admin'){orgSelected=id;page='access';render();}
  if(action.startsWith('edit-')&&action!=='edit-account')orgEdit(action.slice(5),id);
  if(action==='driver-accounts'){const driver=orgDrivers().find(entry=>entry.national===id);if(driver)orgShowAccounts('driver:'+id,driver.name);}
  if(action==='org-accounts'){const org=orgById(id);if(org)orgShowAccounts('party:'+org.name,org.name);}
  if(action==='add-account'||action==='edit-account')orgEditAccount(id);
  if(action==='toggle-account'&&orgAccountContext){
    const key=orgAccountContext.key+'|'+id;
    const index=orgState.inactiveAccounts.indexOf(key);
    if(index<0)orgState.inactiveAccounts.push(key);else orgState.inactiveAccounts.splice(index,1);
    orgSave();render();orgShowAccounts(orgAccountContext.key,orgAccountContext.title);
  }
});
document.addEventListener('input',event=>{
  if(event.target.matches('#org-demo-form[data-kind="member"] input[name="national"]')){
    const username=event.target.form.elements.username;
    if(!username.dataset.edited)username.value=event.target.value;
  }
  if(event.target.matches('#org-demo-form input[name="username"]'))event.target.dataset.edited='true';
  if(event.target.id==='org-demo-filter')content.querySelectorAll('[data-org-row]').forEach(row=>row.hidden=!importText(row.dataset.orgRow).toLowerCase().includes(importText(event.target.value).toLowerCase()));
});
document.addEventListener('change',event=>{
  if(event.target.matches('[data-org-group]'))event.target.closest('fieldset').querySelectorAll('input[name="permission"]').forEach(input=>input.checked=event.target.checked);
  if(event.target.matches('input[name="permission"]')){
    const group=event.target.closest('fieldset');
    const inputs=[...group.querySelectorAll('input[name="permission"]')],toggle=group.querySelector('[data-org-group]');
    toggle.checked=inputs.every(input=>input.checked);toggle.indeterminate=!toggle.checked&&inputs.some(input=>input.checked);
  }
  if(event.target.id==='org-access-company'){orgSelected=event.target.value;render();}
  if(event.target.matches('#org-demo-form select[name="provider"]'))event.target.form.elements.method.innerHTML=(event.target.value==='تومان'?['خودکار']:['پایا','حساب به حساب']).map(value=>orgOption(value,value)).join('');
});
document.addEventListener('submit',event=>{
  const form=event.target;
  if(form.id!=='org-demo-form')return;
  event.preventDefault();
  const kind=form.dataset.kind,id=form.dataset.id,data=new FormData(form),entry=Object.fromEntries(data);
  const fail=message=>form.querySelector('[data-org-error]').textContent=message;
  if(kind!=='account'&&role!=='admin')return;
  entry.id=id||orgId();entry.active=data.has('active');
  let list;
  if(kind==='org'){
    list=orgState.organizations;entry.activities=data.getAll('activity');
    if(!entry.activities.length)return fail('حداقل یک نوع فعالیت انتخاب کنید.');
    if(list.some(org=>org.id!==id&&org.national===entry.national))return fail('شناسه ملی قبلاً ثبت شده است.');
    if(id&&orgById(id)?.name!==entry.name)return fail('تغییر نام سازمان دارای ارتباط مالی در دمو غیرفعال است.');
  }
  if(kind==='role'){
    list=orgState.roles;entry.org=orgSelected;entry.permissions=data.getAll('permission');
    if(!entry.permissions.length)return fail('حداقل یک مجوز انتخاب کنید.');
    if(!entry.active&&orgState.members.some(member=>member.role===id&&member.active))return fail('ابتدا نقش اعضای فعال را تغییر دهید.');
  }
  if(kind==='member'){
    list=orgState.members;entry.org=orgSelected;
    entry.name=entry.firstName.trim()+' '+entry.lastName.trim();
    entry.roleIds=data.getAll('roleIds');
    if(!entry.roleIds.length)return fail('حداقل یک نقش انتخاب کنید.');
    entry.role=entry.roleIds[0];
    entry.mustChangePassword=id?(list.find(member=>member.id===id)?.mustChangePassword??false):true;
    delete entry.password;
    if(list.some(member=>member.id!==id&&member.org===orgSelected&&member.national===entry.national))return fail('این شخص قبلاً عضو سازمان است.');
  }
  if(kind==='fee'){
    list=orgState.fees;entry.amount=Number(entry.amount);
    if(entry.amount<0||(entry.mode==='percent'&&entry.amount>100)||entry.start&&entry.end&&entry.end<entry.start)return fail('مبلغ یا بازه اعتبار معتبر نیست.');
    if(entry.active&&list.some(fee=>fee.id!==id&&fee.active&&fee.org===entry.org&&fee.provider===entry.provider&&fee.method===entry.method&&(!fee.end||!entry.start||fee.end>=entry.start)&&(!entry.end||!fee.start||entry.end>=fee.start)))return fail('تعرفه فعال هم‌پوشان وجود دارد.');
  }
  if(kind==='account'){
    const key=orgAccountContext.key,accounts=demoDestinations[key]??=[];
    entry.account=entry.account.trim();
    if(!entry.account)return fail('شناسه حساب را وارد کنید.');
    if(accounts.some(account=>account.account===entry.account&&account.account!==id))return fail('این حساب قبلاً ثبت شده است.');
    if(id&&id!==entry.account){const old=key+'|'+id;if(!orgState.inactiveAccounts.includes(old))orgState.inactiveAccounts.push(old);}
    const existing=accounts.find(account=>account.account===entry.account);
    if(existing)existing.method=entry.method;else accounts.push({account:entry.account,method:entry.method,used:false});
    localStorage.setItem('saba-demo-destinations',JSON.stringify(demoDestinations));orgSave();
    render();orgShowAccounts(key,orgAccountContext.title);return;
  }
  if(!list)return;
  const index=list.findIndex(item=>item.id===id);
  if(index<0)list.push(entry);else list[index]=entry;
  orgSave();overlay.classList.add('hidden');render();toast('تغییرات ذخیره شد');
});
render();
