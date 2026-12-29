const contractDemo = JSON.parse(localStorage.getItem('saba-contract-demo') || 'null') || [
  {name:'حمل مسیر بندرعباس',owner:'صاحب کالای نمونه',carriers:'باربری نمونه، باربری دوم نمونه',origin:'تهران',destination:'بندرعباس',rate:10500,min:18000,max:30000,strict:true,preferred:true},
  {name:'حمل مسیر چابهار',owner:'صاحب کالای نمونه',carriers:'باربری نمونه',origin:'تهران',destination:'چابهار',rate:12000}
];
const contractNumber = value => value == null ? '—' : number(value);
const contractFields = [
  ['name','عنوان قرارداد',true],['owner','صاحب کالا',true],['carriers','باربری‌ها',true],
  ['origin','مبدأها'],['destination','مقصدها'],['goods','کالاها'],
  ['start','شروع اعتبار'],['end','پایان اعتبار'],['rate','نرخ (ریال / کیلوگرم)'],
  ['min','حداقل وزن بار (کیلوگرم)'],['max','حداکثر وزن بار (کیلوگرم)'],
  ['shortage','کسری مجاز تخلیه (کیلوگرم)'],['penalty','جریمه کسری (ریال / کیلوگرم)']
];
const contractNumeric = ['rate','min','max','shortage','penalty'];
const contractValues = value => (value||'').split(/[،,]/).map(item=>item.trim()).filter(Boolean);
const contractChoices = {
  owner:['صاحب کالای نمونه',...records.map(record=>record.owner)],
  carriers:['باربری نمونه','باربری دوم نمونه',...records.map(record=>record.company)],
  origin:['تهران','اصفهان','شیراز',...records.map(record=>record.route?.split('←')[0]?.trim())],
  destination:['بندرعباس','چابهار','اصفهان',...records.map(record=>record.route?.split('←')[1]?.trim())],
  goods:records.map(record=>record.goods)
};
function contractOptions(key,current=''){
  return [...new Set([...contractChoices[key],...contractValues(current)].filter(Boolean))];
}
function contractSelect(key,current,required=false,empty='انتخاب کنید'){
  return `<select name="${key}" ${required?'required':''}><option value="">${empty}</option>${contractOptions(key,current).map(value=>`<option value="${safe(value)}" ${value===current?'selected':''}>${safe(value)}</option>`).join('')}</select>`;
}
function contractField(key,label,required,contract){
  const current=contract[key]??'';
  if(key==='owner')return `<label>${label}${contractSelect(key,current,true)}</label>`;
  if(key in contractChoices){
    const selected=contractValues(current);
    return `<div class="contract-multi"><span>${label}</span><details><summary>${safe(selected.join('، ')||'انتخاب کنید')}</summary><div class="contract-choices">${contractOptions(key,current).map(value=>`<label><input type="checkbox" name="${key}" value="${safe(value)}" ${selected.includes(value)?'checked':''}> ${safe(value)}</label>`).join('')}</div></details></div>`;
  }
  const type=key==='start'||key==='end'?'type="date"':contractNumeric.includes(key)?'type="number" min="0"':'';
  return `<label>${label}<input name="${key}" value="${safe(current)}" ${type} ${required?'required':''}></label>`;
}
contracts = function(){
  return heading('قراردادها','مدیریت شرایط حمل، نرخ و کنترل‌های ورود بارنامه')+
    `<div class="panel"><div class="toolbar"><strong>قراردادهای حمل</strong><span class="toolbar-spacer"></span>${role==='admin'?'<button class="btn primary" data-contract-edit="-1">+ تعریف قرارداد</button>':''}</div><div class="table-wrap"><table class="workflow-table"><thead><tr><th>قرارداد</th><th>صاحب کالا و باربری</th><th>مسیر</th><th>نرخ (ریال / کیلوگرم)</th><th>بازه وزن (کیلوگرم)</th><th>اقدام</th></tr></thead><tbody>${contractDemo.map((contract,index)=>`<tr><td><strong>${safe(contract.name)}</strong>${contract.preferred?'<span class="subtext">پیش‌فرض صاحب کالا</span>':''}</td><td>${safe(contract.owner)}<span class="subtext">${safe(contract.carriers)}</span></td><td>${safe(contract.origin||'همه')} ← ${safe(contract.destination||'همه')}</td><td>${contractNumber(contract.rate)}</td><td>${contractNumber(contract.min)} تا ${contractNumber(contract.max)}<span class="subtext">${contract.strict?'شرط پذیرش':'هشدار'}</span></td><td><button class="text-btn" data-contract-edit="${index}">${role==='admin'?'ویرایش':'مشاهده'}</button></td></tr>`).join('')}</tbody></table></div></div>`;
};
function openContractDemo(index){
  const contract=contractDemo[index]||{};
  const editable=role==='admin';
  const fields = entries=>entries.map(([key,label,required])=>contractField(key,label,required,contract)).join('');
  showModal(index<0?'تعریف قرارداد':contract.name,`<form id="contract-demo-form" data-index="${index}"><fieldset ${editable?'':'disabled'} style="border:0;padding:0;margin:0;min-width:0"><h3>دامنه قرارداد</h3><div class="filter-grid">${fields(contractFields.slice(0,8))}</div><p><label><input type="checkbox" name="preferred" ${contract.preferred?'checked':''}> پیش‌فرض این صاحب کالا، در صورت تطابق شرایط</label></p><h3>نرخ و اعتبارسنجی ورود</h3><div class="filter-grid">${fields(contractFields.slice(8,11))}</div><p><label><input type="checkbox" name="strict" ${contract.strict?'checked':''}> وزن خارج از بازه مانع ثبت ردیف شود</label></p><h3>کسری تخلیه</h3><div class="filter-grid">${fields(contractFields.slice(11))}</div></fieldset><p data-contract-error role="alert"></p></form>`,editable?'<button class="btn primary" type="submit" form="contract-demo-form">ذخیره در دمو</button>':'');
  modal.closest('.modal')?.classList.add('wide-modal');
}
const previousContractRender=render;
render=function(){
  previousContractRender();
  if(page==='working' && ['admin','operations'].includes(role)){
    content.querySelector('.page-head')?.insertAdjacentHTML('beforeend','<button class="btn primary" data-contract-upload>بارگذاری بارنامه</button>');
  }
};
const contractUploadRows=[
  {line:2,weight:24000,rate:null},
  {line:3,weight:25000,rate:11500},
  {line:4,weight:34000,rate:10500}
];
function contractUploadPreview(contract){
  return contractUploadRows.map(row=>{
    const out=(contract?.min!=null&&row.weight<contract.min)||(contract?.max!=null&&row.weight>contract.max);
    const rate=row.rate??contract?.rate;
    const amount=rate==null?null:Math.round(rate*row.weight);
    const different=row.rate!=null&&contract?.rate!=null&&row.rate!==contract.rate;
    return {...row,amount,different,out,blocked:amount==null||Boolean(out&&contract?.strict)};
  });
}
const contractUploadFields=[['carriers','شرکت باربری'],['owner','صاحب کالا'],['origin','مبدأ'],['destination','مقصد']];
let contractUploadScope={};
const contractMatchesUpload = (item,scope) => contractUploadFields.every(([key])=>scope[key]) &&
  item.owner===scope.owner && contractValues(item.carriers).includes(scope.carriers) &&
  ['origin','destination'].every(key=>!item[key]||contractValues(item[key]).includes(scope[key]));
function contractUploadOptions(index){
  return '<option value="-1">بدون قرارداد</option>'+contractDemo.map((item,id)=>contractMatchesUpload(item,contractUploadScope)?`<option value="${id}" ${id===index?'selected':''}>${safe(item.name)}${item.preferred?' · پیش‌فرض':''}</option>`:'').join('');
}
let uploadedWaybills=null;
let uploadName='';
function uploadResults(contract){
  return uploadedWaybills?validateWaybillRows(uploadedWaybills,contract,records,contractUploadScope):contractUploadPreview(contract);
}
function openContractUpload(index=-1,preview=false){
  const contract=contractDemo[index];
  const rows=preview?uploadResults(contract):[];
  const valid=rows.filter(row=>!row.blocked);
  const warning=row=>!row.blocked&&(row.issues?.some(issue=>issue.type==='warning')||row.different||row.out);
  const warnings=rows.filter(warning).length;
  const issues=row=>row.issues||[
    ...(row.out?[{col:13,value:row.weight,label:'جمع وزن بارنامه',message:'وزن خارج از بازه قرارداد است.',type:row.blocked?'error':'warning'}]:[]),
    ...(row.different?[{col:12,value:row.rate,label:'نرخ نمونه',message:'اختلاف نرخ با قرارداد؛ نرخ نمونه حفظ می‌شود.',type:'warning'}]:[]),
    ...(row.amount==null?[{col:12,label:'کرایه',message:'مبلغ و نرخ قرارداد موجود نیست.',type:'error'}]:[])
  ];
  const table=rows.slice().sort((a,b)=>Number(b.blocked)-Number(a.blocked)||Number(warning(b))-Number(warning(a))).map(row=>{
    const found=issues(row);
    return `<tr><td>${number(row.line)}</td><td>${safe(row.waybillNumber||'—')}</td><td>${row.blocked?'—':contractNumber(row.amount)}</td><td><strong class="${row.blocked?'import-error':warning(row)?'import-warning':''}">${row.blocked?(found.some(issue=>issue.type==='error')?'خطا · ثبت نمی‌شود':'تکراری · ثبت نمی‌شود'):warning(row)?'هشدار · قابل ثبت':'آماده ثبت'}</strong>${found.length?`<ul class="import-issues">${found.map(issue=>`<li><strong><bdi dir="ltr">${String.fromCharCode(65+issue.col)}${row.line}</bdi> · ${safe(issue.label)}</strong> <span>مقدار: ${safe(issue.value===''||issue.value==null?'خالی':String(issue.value))}</span><br>${safe(issue.message)}</li>`).join('')}</ul>`:row.expected===row.amount&&row.cells?.[12]===''?'<span class="subtext">با نرخ قرارداد تکمیل شد.</span>':''}</td></tr>`;
  }).join('');
  showModal('بارگذاری بارنامه',`<form id="contract-upload-scope"><fieldset ${preview?'disabled':''}><div class="filter-grid">${contractUploadFields.map(([key,label])=>`<label>${label}${contractSelect(key,contractUploadScope[key],true)}</label>`).join('')}<label>قرارداد (اختیاری)<select id="contract-upload-select">${contractUploadOptions(index)}</select></label></div></fieldset></form>
  ${preview?`<p>${safe(uploadName||'داده نمونه')} · <strong>${number(valid.length)} قابل ثبت</strong> · ${number(warnings)} دارای هشدار · ${number(rows.length-valid.length)} غیرقابل ثبت</p><div class="table-wrap"><table class="workflow-table"><thead><tr><th>ردیف اکسل</th><th>شماره بارنامه</th><th>مبلغ قابل ثبت (ریال)</th><th>نتیجه و راه اصلاح</th></tr></thead><tbody>${table}</tbody></table></div>${warnings?'<p><label><input type="checkbox" id="contract-warning-confirm"> ثبت ردیف‌های دارای هشدار را تأیید می‌کنم.</label></p>':''}`:`<div class="contract-upload-file"><label>اکسل بارنامه‌ها<input type="file" accept=".xls,.xlsx" ${contractUploadFields.every(([key])=>contractUploadScope[key])?'':'disabled'}></label><a class="text-btn" href="../local-projects/Transport/SabaWeb/Download/barnameh.xls" download>دانلود قالب سامانه فعلی</a> · <button class="text-btn" data-contract-fill-sample>تکمیل فیلدها با داده نمونه</button></div>`}
  <p data-contract-error class="import-error" role="alert"></p>`,
  preview?`<button class="btn" data-contract-upload-back>بازگشت برای اصلاح</button> <button class="btn primary" data-contract-upload-confirm ${valid.length?'':'disabled'}>ثبت ${number(valid.length)} ردیف قابل ثبت</button>`:'<button class="btn" data-contract-upload-preview>بررسی داده نمونه</button>');
  modal.closest('.modal')?.classList.add('wide-modal');
}
document.addEventListener('submit',event=>{
  const form=event.target;
  if(form.id!=='contract-demo-form'||role!=='admin')return;
  event.preventDefault();
  const data=new FormData(form);
  const contract=Object.fromEntries(data);
  for(const key of ['carriers','origin','destination','goods'])contract[key]=data.getAll(key).join('، ');
  if(!contract.carriers||(contract.start&&contract.end&&contract.end<contract.start)){
    form.querySelector('[data-contract-error]').textContent=!contract.carriers?'حداقل یک باربری انتخاب کنید.':'پایان اعتبار نباید قبل از شروع باشد.';
    return;
  }
  const index=Number(form.dataset.index);
  contract.preferred=Boolean(contract.preferred);
  contract.strict=Boolean(contract.strict);
  for(const key of contractNumeric)contract[key]=contract[key]===''?null:Number(contract[key]);
  if(contract.min!=null&&contract.max!=null&&contract.min>contract.max){
    form.querySelector('[data-contract-error]').textContent='حداقل وزن نباید از حداکثر بیشتر باشد.';
    return;
  }
  if(contract.preferred)contractDemo.forEach((item,id)=>{if(id!==index&&item.owner===contract.owner)item.preferred=false});
  if(index<0)contractDemo.push(contract);else contractDemo[index]=contract;
  localStorage.setItem('saba-contract-demo',JSON.stringify(contractDemo));
  overlay.classList.add('hidden');
  render();
});
document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  if(button.hasAttribute('data-contract-edit'))openContractDemo(Number(button.dataset.contractEdit));
  if(button.hasAttribute('data-contract-upload')){
    contractUploadScope={};
    uploadedWaybills=null;
    uploadName='';
    openContractUpload();
  }
  if(button.hasAttribute('data-contract-fill-sample')){
    contractUploadScope={carriers:'باربری نمونه',owner:'صاحب کالای نمونه',origin:'تهران',destination:'بندرعباس'};
    openContractUpload(contractDemo.findIndex(item=>item.preferred&&contractMatchesUpload(item,contractUploadScope)));
  }
  const select=document.querySelector('#contract-upload-select');
  if(!select)return;
  if(button.hasAttribute('data-contract-upload-preview')&&document.querySelector('#contract-upload-scope').reportValidity()){
    uploadedWaybills=null;
    uploadName='';
    openContractUpload(Number(select.value),true);
  }
  if(button.hasAttribute('data-contract-upload-back')){
    uploadedWaybills=null;
    uploadName='';
    openContractUpload(Number(select.value));
  }
  if(button.hasAttribute('data-contract-upload-confirm')){
    const confirmed=document.querySelector('#contract-warning-confirm');
    if(confirmed&&!confirmed.checked){
      modal.querySelector('[data-contract-error]').textContent='برای ادامه، ثبت ردیف‌های دارای هشدار را تأیید کنید.';
      return;
    }
    const contract=contractDemo[Number(select.value)];
    const reviewed=uploadResults(contract);
    const rows=reviewed.filter(row=>!row.blocked);
    let id=Math.max(1002000,...records.map(record=>Number(record.id)||0));
    for(const row of rows){
      const recordId=row.waybillNumber&&!records.some(record=>record.id===row.waybillNumber)?row.waybillNumber:String(++id);
      records.unshift({
      id:recordId,waybillNumber:row.waybillNumber,serial:row.serial,date:row.date||settlementExample.date,
      driver:row.driver||'راننده نمونه اکسل',national:row.national||'0000000000',
      goods:row.goods,base:row.base,mobile:row.mobile,plate:row.plate,plateSerial:row.plateSerial,
      importedSecondDriver:row.national2?{national:row.national2,first:row.first2,last:row.last2,mobile:row.mobile2}:null,
      owner:contractUploadScope.owner,company:contractUploadScope.carriers,route:`${contractUploadScope.origin} ← ${contractUploadScope.destination}`,weight:row.weight,
      rate:row.rate??contract?.rate,gross:row.amount,settlementBasis:contract?.name,
      importReview:{line:row.line,warningAccepted:Boolean(row.issues?.length||row.different||row.out),fileAmount:row.cells?.[12],contractRate:contract?.rate??null},
      items:[{title:'پرداخت بارنامه',amount:row.amount,status:'working'}]
      });
    }
    save();
    filters={};
    render();
    const skipped=reviewed.filter(row=>row.blocked);
    showModal('نتیجه ثبت آزمایشی',`<p>${number(rows.length)} بارنامه در «در انتظار عملیات» ثبت شد. ${number(skipped.length)} ردیف ثبت نشد.</p>${skipped.length?`<p>ردیف‌های ثبت‌نشده: ${skipped.map(row=>number(row.line)).join('،‌ ')}</p>`:''}`);
  }
});
document.addEventListener('change',async event=>{
  const choices=event.target.closest('.contract-multi details');
  if(choices)choices.querySelector('summary').textContent=Array.from(choices.querySelectorAll('input:checked'),input=>input.value).join('، ')||'انتخاب کنید';
  const scope=event.target.closest('#contract-upload-scope');
  if(scope&&event.target.name){
    contractUploadScope=Object.fromEntries(new FormData(scope));
    scope.querySelector('#contract-upload-select').innerHTML=contractUploadOptions(contractDemo.findIndex(item=>item.preferred&&contractMatchesUpload(item,contractUploadScope)));
    modal.querySelector('.contract-upload-file input').disabled=!scope.checkValidity();
  }
  const input=event.target;
  if(!input.matches('.contract-upload-file input[type="file"]'))return;
  const file=input.files[0];
  if(!file)return;
  const error=modal.querySelector('[data-contract-error]');
  error.textContent='در حال بررسی فایل…';
  try{
    if(!/\.xlsx?$/i.test(file.name)||file.size>10*1024*1024)throw Error('فایل باید اکسل xls یا xlsx و حداکثر ۱۰ مگابایت باشد.');
    const bytes=await file.arrayBuffer();
    if(!input.isConnected||input.files[0]!==file||overlay.classList.contains('hidden'))return;
    uploadedWaybills=readWaybillWorkbook(bytes);
    uploadName=file.name;
    openContractUpload(Number(modal.querySelector('#contract-upload-select').value),true);
  }catch(reason){
    if(!input.isConnected||input.files[0]!==file)return;
    error.textContent=reason.message?.match(/[آ-ی]/)?reason.message:'فایل خوانده نشد. قالب اصلی را دوباره دانلود کنید و فایل سالم و بدون رمز بارگذاری کنید.';
    input.value='';
  }
});
render();
