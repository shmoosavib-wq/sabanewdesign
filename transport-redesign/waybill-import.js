const waybillHeaders=['مبلغ پایه','کالا','کد ملی راننده اول','نام راننده اول','نام خانوادگی راننده اول','شماره همراه راننده اول','کد ملی راننده دوم','نام راننده دوم','نام خانوادگی راننده دوم','شماره همراه راننده دوم','سریال پلاک','پلاک','جمع باقیمانده کرایه','جمع وزن بارنامه','سریال بارنامه','شماره بارنامه','تاریخ بارنامه'];
const importText=value=>String(value??'').trim().replace(/[۰-۹٠-٩]/g,digit=>String(digit.charCodeAt(0)&15)).replace(/ي/g,'ی').replace(/ك/g,'ک');
const importAmount=value=>{
  const cleaned=value.replace(/[٬,\s]/g,'');
  return /^\d+$/.test(cleaned)&&Number.isSafeInteger(Number(cleaned))?Number(cleaned):null;
};
const importNational=value=>{
  if(!/^\d{10}$/.test(value))return false;
  const remainder=[...value.slice(0,9)].reduce((sum,digit,index)=>sum+Number(digit)*(10-index),0)%11;
  return Number(value[9])===(remainder<2?remainder:11-remainder);
};
function readWaybillWorkbook(bytes){
  const signature=new Uint8Array(bytes);
  if(!((signature[0]===0x50&&signature[1]===0x4b)||(signature[0]===0xd0&&signature[1]===0xcf)))throw Error('محتوای فایل اکسل معتبر نیست. فایل را با قالب اصلی ذخیره کنید.');
  const workbook=XLSX.read(bytes,{type:'array',sheetRows:10002,sheets:0});
  const sheet=workbook.Sheets[workbook.SheetNames[0]];
  if(!sheet?.['!ref'])throw Error('شیت اول فایل خالی است.');
  const end=XLSX.utils.decode_range(sheet['!ref']).e.r;
  if(end>=10001)throw Error('فایل بیش از ۱۰٬۰۰۰ ردیف دارد؛ آن را به چند فایل تقسیم کنید.');
  const read=(row,col)=>{
    const cell=sheet[XLSX.utils.encode_cell({r:row,c:col})];
    return importText(cell?.t==='e'?cell.w||'#ERROR':cell?.w??cell?.v);
  };
  const wrong=waybillHeaders.flatMap((label,col)=>read(0,col)===label?[]:[`${XLSX.utils.encode_col(col)} (${label})`]);
  if(wrong.length)throw Error(`سرستون‌های ردیف ۱ با قالب اصلی تطابق ندارند: ${wrong.join('، ')}`);
  const rows=[];
  for(let row=1;row<=end;row++){
    const cells=waybillHeaders.map((_,col)=>read(row,col));
    if(cells.some(Boolean))rows.push({line:row+1,cells});
  }
  if(!rows.length)throw Error('شیت اول هیچ بارنامه‌ای ندارد. ورود داده از ردیف ۲ شروع می‌شود.');
  return rows;
}
function validateWaybillRows(rows,contract,existing,scope){
  const key=(serial,id)=>`${serial}|${id}`;
  const counts=new Map();
  for(const {cells} of rows){
    const identity=key(cells[14],cells[15]);
    counts.set(identity,(counts.get(identity)||0)+1);
  }
  const known=new Set(existing.filter(record=>record.company===scope.carriers&&record.serial).map(record=>key(importText(record.serial),importText(record.waybillNumber||record.id))));
  return rows.map(({line,cells})=>{
    const [base,goods,national,first,last,mobile,national2,first2,last2,mobile2,plateSerial,plate,freight,rawWeight,serial,waybillNumber,date]=cells;
    const issues=[];
    const add=(col,message,type='error')=>issues.push({col,label:waybillHeaders[col],value:cells[col],message,type});
    const check=(col,test,message)=>{if(!test)add(col,cells[col]?message:'این سلول الزامی است و خالی مانده است.');};
    const weight=importAmount(rawWeight);
    const fileAmount=importAmount(freight);
    const expected=contract?.rate>0&&weight>0?Math.round(contract.rate*weight):null;
    const amount=freight?fileAmount:expected;
    const name=value=>/^[آ-ی\s‌]+$/.test(value);
    const phone=value=>/^(?:0\d{10}|9\d{9})$/.test(value);
    check(1,goods,'نام کالا را وارد کنید.');
    check(2,importNational(national),'کد ملی باید ۱۰ رقم و دارای رقم کنترل معتبر باشد؛ صفر اول را حفظ کنید.');
    check(3,name(first),'نام را با حروف فارسی وارد کنید.');
    check(4,name(last),'نام خانوادگی را با حروف فارسی وارد کنید.');
    check(5,phone(mobile),'شماره همراه باید ۱۱ رقم با صفر یا ۱۰ رقم با ۹ شروع شود.');
    if([national2,first2,last2,mobile2].some(Boolean)){
      check(6,importNational(national2),'کد ملی راننده دوم معتبر نیست.');
      check(7,name(first2),'نام راننده دوم را با حروف فارسی وارد کنید.');
      check(8,name(last2),'نام خانوادگی راننده دوم را با حروف فارسی وارد کنید.');
      check(9,phone(mobile2),'شماره همراه راننده دوم معتبر نیست.');
      if(national2&&national2===national)add(6,'کد ملی راننده دوم با راننده اول یکسان است.');
    }
    check(10,/^\d{2}$/.test(plateSerial),'سریال پلاک باید دو رقم باشد.');
    check(11,/^\d{3}[آ-ی]\d{2}$/.test(plate),'پلاک باید سه رقم، یک حرف فارسی و دو رقم داشته باشد.');
    check(13,weight>0,'وزن باید عدد صحیحِ مثبت بر حسب کیلوگرم باشد.');
    check(12,Number.isSafeInteger(amount)&&amount>0,'کرایه باید عدد صحیحِ مثبت بر حسب ریال باشد.');
    if(base&&(importAmount(base)==null||(amount>0&&importAmount(base)>amount)))add(0,'مبلغ پایه باید عدد صحیح نامنفی و حداکثر برابر کرایه باشد.');
    check(14,/^\d{2}\/(?:\d+|[آ-یA-Za-z]+)$/.test(serial),'سریال را به شکل دو رقم، ممیز و سال یا کد شرکت وارد کنید.');
    check(15,/^\d{4,7}$/.test(waybillNumber),'شماره بارنامه باید ۴ تا ۷ رقم باشد.');
    const dateMatch=date.match(/^(\d{4})\/(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])$/);
    check(16,dateMatch&&(+dateMatch[2]<=6||+dateMatch[3]<=30),'تاریخ شمسی معتبر را به شکل سال/ماه/روز وارد کنید؛ نمونه: ۱۴۰۵/۰۹/۲۴.');
    if(serial&&waybillNumber&&counts.get(key(serial,waybillNumber))>1)add(15,'ترکیب شماره و سریال در همین فایل تکرار شده است.','duplicate');
    if(serial&&waybillNumber&&known.has(key(serial,waybillNumber)))add(15,'بارنامه با همین شماره، سریال و باربری قبلاً در دمو ثبت شده است.','duplicate');
    if(weight>0&&((contract?.min!=null&&weight<contract.min)||(contract?.max!=null&&weight>contract.max)))add(13,`وزن خارج از بازه قرارداد است: ${contract.min??'—'} تا ${contract.max??'—'} کیلوگرم.`,contract.strict?'error':'warning');
    if(fileAmount>0&&expected!=null&&fileAmount!==expected)add(12,`کرایه قراردادی: ${expected.toLocaleString('fa-IR')} ریال؛ مبلغ فایل در صورت تأیید حفظ می‌شود.`,'warning');
    const blocked=issues.some(issue=>issue.type!=='warning');
    return {line,cells,issues,blocked,amount,weight,expected,rate:fileAmount>0&&weight>0?fileAmount/weight:contract?.rate,waybillNumber,serial,date,goods,national,driver:`${first} ${last}`.trim(),mobile,national2,first2,last2,mobile2,plateSerial,plate,base:importAmount(base)};
  });
}
