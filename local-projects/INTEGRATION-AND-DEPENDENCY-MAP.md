# نقشه وضع موجود سامانه‌های صبابار

تاریخ بررسی: ۲ دسامبر ۲۰۲۶  
دامنه: فقط فایل‌هایی که اکنون در `local-projects` موجودند. این سند برداشت وضع موجود است؛ طراحی مقصد یا تصمیم نهایی فناوری نیست.

## وضعیت دسترسی Azure DevOps

مرجع اصلی سورس‌ها Azure DevOps داخلی است. ریموت کلون ERP به پروژه/مخزن `Saba/ERP` روی میزبان داخلی `192.168.10.81` اشاره می‌کند و شاخه‌ی محلی `Dev` است. دسترسی مستقیم Azure در این نشست با 401 مواجه شد؛ کاربر چند آرشیو سورس را در همین پوشه قرار داد و آن‌ها استخراج شدند. وجود تمام فایل‌های غیرمحرمانه‌ی آرشیوهای کدی با فهرست ZIP تطبیق داده شد؛ فایل‌های `.env` از استخراج کنار گذاشته شدند. آرشیوها history و branch ندارند؛ تا ارائه‌ی manifest/نسخه از Azure، ارتباطشان با شاخه‌ی جاری یا انتشار عملیاتی تأیید نشده است. هیچ رمز یا PAT در گزارش ذخیره نشود.

## نتیجه اجرایی

اکنون سورس‌های ERP، پورتال/سامانه‌ی Transport، سامانه‌ی قدیمی Payment، PaymentHub، MicroService-People، MicroService-Shared، پردازشگر صف گزارش، فرانت اپ راننده و آرشیوهای فرانت BNPL/لجستیک در دسترس‌اند. People از قراردادهای gRPC مشترک استفاده می‌کند و برای Transport، Payment، UserAccess و سرویس شخص ثالث مقصد تنظیم می‌کند؛ اما بخشی از مقصدها در آرشیوهای حاضر نیستند و PaymentHub حاضر ظاهراً gRPC endpoint منطبق ارائه نمی‌کند.

این هنوز کل سامانه‌های سازمان نیست: `Saba-Logistic` فقط قالب خام Create React App است؛ اپ مستقل صاحب کالا/باربری، backend واقعی اقساط/BNPL، UserAccess و ThirdParty service و احتمالاً میزبان gRPC Transport/Payment هنوز ارائه نشده‌اند. اتصال دیتابیس‌ها و تطبیق عددی پرداخت با ERP نیز بدون قراردادها و محیط تست قابل تأیید نیست.

## فهرست سورس و منشأ

| سامانه | آنچه در دسترس است | منشأ/نسخه قابل اثبات | وضعیت بررسی |
|---|---|---|---|
| ERP | `ERP/NaraErp`؛ solution دات‌نت با چند پروژه‌ی Presentation، API، Store، WebApi و DataMiningServer | کلون Git، شاخه `Dev`؛ وضعیت محلی بدون تغییر tracked هنگام شروع بررسی | ساختار میزبان‌ها، بخشی از کنترلرها و مدل persistence بررسی شد؛ برای گزارش کامل endpoint/schema نیاز به پیمایش مرحله‌ای کل solution است |
| اپ راننده | `Front Sababar(new_ver)`؛ React 18، TypeScript، CRA/CRACO | ZIP استخراج‌شده؛ شناسه‌ی commit/branch در دسترس نیست | مسیرها و API clientهای مرتبط مرور شد؛ ساختار graphify قبلی موجود است |
| BNPL Store | `bnpl-store`؛ React 18، TypeScript، Webpack | ZIP استخراج‌شده؛ شناسه‌ی commit/branch در دسترس نیست | router، client و کد mock مرور شد؛ گراف قبلی موجود است |
| Transport | `Transport/Transport.sln`؛ ASP.NET MVC روی .NET Framework 4.8؛ پروژه‌های `SabaWeb` و `SabaRepository`؛ ۲۳۶ controller | `Transport.zip`؛ branch/commit ندارد | گردش‌های بارنامه، راننده، صاحب کالا، حساب/مانده، پیش‌پرداخت، پرداخت، کمیسیون و گزارش در ساختار کد دیده می‌شود؛ میزبان gRPC مستقل اثبات نشد |
| Payment legacy | `Payment/Payment.sln`؛ MVC/.NET Framework؛ پروژه‌های `SabaAppV2` و `SabaKernel`؛ حدود ۴۰ controller | `Payment.zip`؛ branch/commit ندارد | مدیریت فرمان/دسته‌ی پرداخت، provider/account، کارت و گزارش در ساختار دیده می‌شود؛ این به‌تنهایی BNPL نیست |
| PaymentHub | `PaymentHub/PaymentHub.sln`؛ Clean Architecture/FastEndpoints، .NET 8؛ ۳ پروژه‌ی تست | `PaymentHub New.zip`؛ branch/commit ندارد | دامنه‌های PaymentCommand، Waybill، Beneficiary و adapterهای Finnotech/Toman؛ host حاضر HTTP است، نه gRPC |
| MicroService-People | Core/UseCases/Infrastructure/Web، FastEndpoints + gRPC، EF و SQL؛ پروژه‌های اجرایی net9.0 و ۳ پروژه‌ی تست | `MicroService-People.zip`؛ branch/commit ندارد | اشخاص/شرکا، راننده، حساب ذی‌نفع و lookupهای وابسته به Transport/Payment؛ `Directory.Build.props` net8.0 می‌گوید ولی csprojهای اجرایی net9.0 را override می‌کنند |
| MicroService-Shared | قراردادهای protobuf شامل ۲۰۱ فایل `.proto`؛ پروژه‌ی کتابخانه net9.0، شامل حوزه‌های People، Payment، FinnoTech، Gateway، نقش‌ها و محاسبه | `MicroService-Shared.zip`؛ branch/commit ندارد | قرارداد مشترک کلیدی برای gRPC client/server؛ نسخه‌گذاری باید با سرویس‌ها تطبیق داده شود |
| ReportQueueProcessor | Worker ویندوزی .NET 8، EF Core و SQL Server | `ReportQueueProcessor.zip`؛ branch/commit ندارد | worker هر دقیقه SabaDb را poll کرده و projection پرداخت بارنامه را sync می‌کند؛ broker queue در کد دیده نشد |
| Saba Logistic | React/CRA خام، فاقد route/API و مدل دامنه‌ی logistics قابل توجه | `Saba Logistic.zip`؛ branch/commit ندارد | scaffold پیش‌فرض است و اپ عملیاتی صاحب کالا/باربری محسوب نمی‌شود |
| PaymentHub / PaymentQueueProcessor آرشیوی | فقط README یا `.gitignore`، بدون کد قابل اجرا | ZIPهای دارای نام مذکور | کد سرویس مستقل از این آرشیوها قابل استخراج نیست |
| BNPL backend و اپ‌های مستقل نقش‌محور | در فایل‌های فعلی شناسایی نشد | نامشخص | backend واقعی اقساط و اپ مستقل صاحب کالا/باربری هنوز گپ است |

## نقشه اتصال‌های قابل اثبات

```mermaid
flowchart LR
  Driver[اپ راننده: Front Sababar]
  BNPL[پنل فروشگاهی BNPL]
  ERPUI[ERP Presentation / Web UI]
  ERPAPI[ERP API / ERPWebApi / Store]
  DM[DataMiningServer]
  People[MicroService-People: HTTP + gRPC]
  Shared[MicroService-Shared: protobuf contracts]
  Transport[Transport MVC .NET Framework]
  LegacyPay[Payment MVC .NET Framework]
  Hub[PaymentHub FastEndpoints HTTP]
  Worker[ReportQueueProcessor Windows Worker]
  Missing[UserAccess / ThirdParty gRPC: source missing]
  Saba[سرویس SabaService: مقصد از تنظیمات محیطی]
  Pay[Payment API: مقصد از تنظیمات محیطی]
  Backend[BNPL backend و مالک داده: نامشخص]
  Driver -->|API clientهای Driver / Identity / Cargo / Movement / Waybill| Backend
  Driver -->|Payment endpoints| Pay
  Driver -->|SabaService remittance و waybill| Saba
  People -->|gRPC Transport :9093| Transport
  People -->|gRPC Payment :9091؛ ناسازگاری احتمالی| Hub
  People -->|gRPC UserAccess :9097 و ThirdParty :9024| Missing
  People -.-> Shared
  LegacyPay -.->|هم‌پوشانی دامنه؛ اتصال runtime اثبات نشده| ERPAPI
  Worker -->|EF Core / SQL Server| ERPDB
  BNPL -->|axios؛ mock adapter پیش‌فرض| BNPL
  BNPL -.->|API واقعی تعریف‌نشده/اثبات‌نشده| Backend
  ERPUI --> ERPAPI
  ERPAPI -->|EF Core / SQL Server در persistence| ERPDB[(پایگاه‌داده Saba/ERP)]
  DM -->|گزارش/داده بیرونی؛ جزئیات باید بررسی شود| Backend
```

خط چین نشان‌دهنده‌ی قرارداد یا اتصال اثبات‌نشده است. People به‌صورت صریح gRPC client و endpointهای تنظیمی دارد. PaymentHub حاضر فقط FastEndpoints را راه‌اندازی می‌کند و gRPC server در آن پیدا نشد؛ اگر endpoint پیکربندی‌شده‌ی Payment به همین host اشاره کند، پروتکل ناسازگار است. مقصد واقعی باید با deployment map/سرویس‌های در حال اجرا تطبیق داده شود. وجود Transport MVC نیز وجود میزبان gRPC تنظیم‌شده در People را اثبات نمی‌کند.

## رفتار و قابلیت‌های دیده‌شده

### اپ راننده

- SPA با مسیرها و سرویس‌های ثبت‌نام/ورود، هویت، پروفایل، راننده، تجهیزات، بار، جابه‌جایی، بارنامه و پرداخت.
- API client اصلی URL پایه را از `REACT_APP_BASE_URL` می‌گیرد، توکن Bearer را از cookie با نام `Token` می‌خواند و در پاسخ 401 آن را حذف و کاربر را به `/login` می‌فرستد.
- client پرداخت endpointهای حساب/شبا، سبدهای پرداخت، انتخاب روش و نظرسنجی را فراخوانی می‌کند.
- client سرویس صبا درخواست حواله و درخواست بارنامه (multipart) را فراخوانی می‌کند.
- در سورس چند client/قرارداد دیده می‌شود؛ در نتیجه یکپارچگی میزبان‌ها، مدل خطا، نسخه API و مالکیت اطلاعات باید با backend و تنظیمات استقرار تطبیق داده شود.
- حضور نام «Movement» یا Location در کد به تنهایی اثبات‌کننده‌ی رفتار GPS پس‌زمینه یا ارسال آفلاین نیست.

### BNPL Store

- package دارای featureهای محصول، سفارش، داشبورد، فروشگاه و اقساط است؛ اما router فقط صفحه‌ی محصولات را فعال می‌کند و مسیرهای dashboard/orders/store/plans/installments را به products برمی‌گرداند.
- تنظیمات کد client از mock adapter استفاده می‌کنند و کد خطا صریحاً اعلام می‌کند قرارداد بک‌اند منتشر نشده و تا آن زمان mock فعال است.
- داده‌ی سفارش/بدهی در mock database و seedها نگهداری می‌شود؛ این مدرک یک backend مالی واقعی، ledger، پرداخت، تسویه یا قرارداد وام نیست.
- بنابراین محاسبه‌های نمایش‌داده‌شده در mock برای تأیید قواعد مالی واقعی قابل استفاده نیستند.

### ERP

- Solution شامل بیش از یک میزبان ASP.NET Core API/UI و پروژه‌ی گزارش/استخراج داده است. بعضی میزبان‌ها Swagger و controller دارند.
- لایه‌ی persistence از EF Core/SQL Server استفاده می‌کند؛ `NaraContext` موجودیت‌هایی در حوزه‌های People/Identity، LogisticRequest، BillLading، Loading، Shipping، Goods، Transporter، Location/Credit و غیره دارد.
- ERP فقط ابزار اداری عمومی نیست و قابلیت‌های حمل‌ونقل/لجستیک نیز در مدل و کنترلرها دیده می‌شود. مرز بین APIهای legacy، ERP و سرویس‌های بیرونی از روی نام پروژه‌ها به تنهایی روشن نیست.
- پیکربندی‌های tracked شامل اسرار/اعتبارنامه‌های ثابت به نظر می‌رسند. مقادیر عمداً در این گزارش تکرار نمی‌شوند؛ باید افشاشده فرض شوند، rotate/revoke شوند و از history نیز بررسی شوند.
- در سورس‌های تازه نیز credential/کلید ثابت در `MicroService-People/src/MicroService.People.Web/appsettings.json` و `Program.cs`، `PaymentHub/src/PaymentHub.Api/appsettings.json`، `Payment/SabaAppV2/Web.config`، `Transport/SabaWeb/Web.config` و `Transport/TransportWeb/Web.config` و `ReportQueueProcessor/ReportWorker/appsettings.json` دیده شد؛ از جمله connection string، JWT و کلید logging. مقدارها در این سند درج نشده‌اند. همه را افشاشده فرض کنید، rotate/revoke کنید و تاریخچه‌ی Git و انتشارهای قبلی را بررسی کنید.

### Transport، Payment، PaymentHub و سرویس People

- `Transport` یک سامانه‌ی قدیمی MVC/.NET Framework 4.8 با UIهای داخلی و controllerهای متعدد است؛ فرآیندهای بارنامه، کمیسیون، حساب صاحب کالا، ثبت/پرداخت و گزارش کنار هم قرار گرفته‌اند. نام دامنه‌ی controllerها قابلیت‌ها را نشان می‌دهد، اما ترتیب stateها باید از handlerها/DB و با کاربر کسب‌وکار تأیید شود.
- `Payment` legacy یک UI عملیاتی جدا برای فرمان‌های پرداخت، batchهای آماده، providerها، حساب‌ها، کارت‌ها و inquiry دارد. هم‌پوشانی مدل‌های Payment بین این سامانه، Transport و ERP نیاز به تعیین system-of-record دارد؛ به خودی خود مالکیت مشترک را ثابت نمی‌کند.
- `PaymentHub` یک host .NET 8 با لایه‌های Core/UseCases/Infrastructure/API و تست‌های unit/functional/integration است. از کد، providerهای Finnotech/Toman، عملیات حساب/شبا و مدل PaymentCommand/Waybill دیده می‌شوند. این سورس به معنی backend BNPL یا اقساط فروشگاهی نیست.
- `MicroService-People` دارای HTTP API و gRPC server است و برای lookupهای اشخاص/شرکا/حساب‌ها، Payment و Transport از قراردادهای Shared استفاده می‌کند. config آن چهار مقصد `TransportEndpoint`, `PaymentEndpoint`, `UserAccessEndpoint`, `ThirdPartyEndpoint` تعریف می‌کند؛ handlerهای People مصرف Transport، Payment و ThirdParty را نشان می‌دهند.
- `MicroService-Shared` قراردادهای protobuf را در حوزه‌های People/Payment/FinnoTech/PaymentGateway/ClientFacingRoles/CalcAmount جمع کرده است. این بسته مرز coupling مستقیم است؛ تغییر پیام باید با نسخه‌ی client و server هماهنگ شود.
- `ReportQueueProcessor` یک Windows Worker با EF Core/SQL Server است که `ApplicationDbContext` و repository پرداخت بارنامه می‌سازد. در startup ثبت آشکاری برای broker/queue دیده نشد؛ منشأ trigger و زمان‌بندی باید از Worker و deployment روشن شود.
- بررسی `Worker.cs` و `BasicManager` نشان می‌دهد این برنامه در حلقه‌ی دوره‌ای (interval پیش‌فرض یک دقیقه) SQL را poll می‌کند؛ پس نام QueueProcessor به معنی استفاده از message broker نیست. `Worker.ExecuteAsync` اجرای `DoWork` را از `Parallel.Invoke` با async lambda فراخوانی می‌کند، که به‌علت async-void شدن delegate احتمالاً کار را از lifecycle/cancellation سرویس جدا می‌کند و باید اصلاح/آزمون شود.
- در repository این worker، حالت پیکربندی `Truncate` دستور `TRUNCATE TABLE` روی جدول گزارش و سپس bulk copy اجرا می‌کند. مقدار فعلی فایل تنظیمات `Normal` است؛ حالت truncate را در هیچ محیط واقعی بدون backup و تأیید DBA فعال نکنید. مسیر `Normal` تغییرات create/update را ذخیره می‌کند، اما پیام نهایی log ظاهراً تعداد updateها را با تعداد appendها می‌پوشاند؛ برای رصد دقیق reconciliation نیاز به اصلاح است.
- در `MicroService-People` و `MicroService-Shared` تنظیم مرکزی Directory.Build.props روی net8.0 است ولی پروژه‌های اصلی با net9.0 آن را override می‌کنند؛ در حالی که PaymentHub و ReportQueueProcessor روی net8.0 هستند. این اختلاف، سازگاری SDK/CI و نسخه‌ی قراردادهای مشترک را به ریسک build/deployment تبدیل می‌کند.
- آرشیو `Saba Logistic` scaffold پیش‌فرض CRA است و مسیرهای کسب‌وکار، API client و مدل دامنه‌ی logistics قابل توجهی ندارد.

## جریان‌های کسب‌وکار: فرضیه‌های قابل راستی‌آزمایی

| جریان | آنچه شواهد فعلی نشان می‌دهد | چیزی که هنوز اثبات نشده |
|---|---|---|
| ثبت و احراز راننده | اپ clientهای login/identity/profile دارد و توکن را در cookie می‌خواند | مرجع نهایی هویت، نقش‌ها، چرخه تأیید مدارک و همگام‌سازی با ERP |
| اعلام/پذیرش بار و حمل | اپ راننده route/serviceهای cargo/movement/waybill دارد؛ Transport MVC کنترلرهای Waybill/Driver/GoodsOwner/Load دارد؛ ERP نیز LogisticRequest و BillLading/Loading/Shipping دارد | linkage شناسه‌ها، مرجع ثبت بار و state machine واحد؛ gRPC TransportEndpoint تنظیمی در People به میزبان server متناظر نیاز دارد |
| پرداخت عملیات حمل | Transport شامل queue/grid/ready/pay/batch/provider controllers است؛ Payment legacy فرمان پرداخت/provider/card/batch دارد؛ PaymentHub مدل WaybillPaymentCommand و provider API دارد | اینکه کدام سرویس پرداخت واقعی را ثبت/اجرا می‌کند، idempotency، callback، ledger، reconciliation، ثبت در ERP و ارتباط با اپ راننده |
| دریافت/پرداخت بانکی | PaymentHub دارای adapterهای Finnotech و Toman برای balance، IBAN و انتقال به IBAN است؛ People از قراردادهای Payment/FinnoTech استفاده می‌کند | چرخه‌ی credential، sandbox/production parity، retry/idempotency، مالکیت token و تطبیق تراکنش با بانک |
| خرید اعتباری/اقساط BNPL | UI و mock order data با مفهوم credit و due date دیده می‌شود | قرارداد وام، مبالغ/گردکردن، پیش‌پرداخت، بازپرداخت/اصلاح قسط، دفترکل، درگاه و ارتباط با ERP |
| گزارش و داده بیرونی | DataMiningServer کنترلرهای گزارش و API دارد | زمان‌بندی jobها، منبع داده، SLA، مالک داده و اثر بر عملیات زنده |

## ماتریس وابستگی‌ها

| مبدأ | مقصد/وابستگی | مدرک | وضعیت اطمینان |
|---|---|---|---|
| اپ راننده | Identity/Driver/Cargo/Movement/Waybill APIs | سرویس‌ها و API clientهای TypeScript | وجود مصرف‌کننده قطعی؛ مقصد و قرارداد سمت سرور نامشخص |
| اپ راننده | Payment API | endpointهای `/Payment/...` در client | مسیرها قطعی؛ میزبان واقعی وابسته به env و backend غایب |
| اپ راننده | SabaService | endpointهای remittance/waybill | مسیرها قطعی؛ مالک سرویس و ارتباط با ERP نامشخص |
| ERP میزبان‌ها | SQL Server | EF Core context/configuration | وابستگی قطعی؛ سرور/DB محیط تولید در این بررسی استفاده یا افشا نشده |
| People | Transport gRPC | `GrpcChannel`، `TransportEndpoint` و handlerهای Transport | مصرف‌کننده قطعی؛ server متناظر با مقصد در سورس‌های حاضر پیدا نشد |
| People | Payment gRPC | `GrpcChannel`، `PaymentEndpoint` و generated clients در Shared | قرارداد مصرف قطعی؛ PaymentHub حاضر HTTP/FastEndpoints است و gRPC hosting ندارد؛ target باید تأیید شود |
| People | UserAccess و ThirdParty gRPC | config و handlerهای UserAccess/ThirdParty | مقصد و implementation این سرویس‌ها در پوشه حاضر نیستند |
| PaymentHub | Finnotech و Toman | adapter/handlerهای Banking API در Infrastructure | وجود اتصال کد قطعی؛ endpoint عملیاتی در این بررسی استفاده نشد |
| ReportQueueProcessor | SQL Server/SabaDb | Worker + EF Core `ApplicationDbContext` + repository پرداخت بارنامه | اتصال DB قطعی؛ هم‌نامی با DBهای legacy محتمل است و topology تولید باید تأیید شود |
| Transport / Payment legacy | بانک‌ها، فایل‌ها و پایگاه‌های داده | `BankApi`, provider controllers, SQL scripts و Web.configها | قرارداد خارجی و مالکیت دقیق DB باید inventory شود |
| ERP | Telerik/Kendo و کتابخانه‌های UI | پروژه‌ها و فایل‌های frontend/config | وابستگی نرم‌افزاری؛ نسخه/مجوز و نیاز runtime باید inventory شود |
| BNPL Store | Mock adapter و seed data | `src/lib/axios.ts`, `src/mocks` | قطعی؛ اتصال واقعی به backend اثبات نشده |
| BNPL Store | سرویس واقعی BNPL | قرارداد/URL در سورس پیدا نشد | گپ؛ تا دریافت OpenAPI یا backend قابل تعیین نیست |

## ارزیابی REA و روش تحلیل

اجرای REA با بسته‌ی npm `rea-agents@7.0.0` بررسی شد، اما metadata بسته Node `24.22.1` یا بالاتر را می‌خواهد و محیط `24.18.0` دارد؛ اجرای npx نیز با خطای cache/package (`ENOENT`) متوقف شد. بنابراین خروجی REA تولید نشده و ادعای اجرای موفق آن نداریم. برای پیمایش ساختاری، Graphify بدون semantic LLM و با استخراج AST روی سورس‌های تازه اجرا شد:

| مخزن | node | edge | یادداشت |
|---|---:|---:|---|
| Transport | 14,665 | 39,311 | فایل‌های vendor/Kendo سهم زیادی از graph دارند؛ چند فایل minified ناقص parse شده‌اند |
| Payment | 6,186 | 17,401 | برخی JS vendor و helperهای فاقد symbol از graph کنار مانده‌اند |
| MicroService-People | 2,416 | 6,313 | graph کد C# و dependencyهای نمادی |
| PaymentHub | 1,616 | 3,510 | graph کد C#؛ فایل‌های endpoint سبک بعضاً symbol استخراج نکردند |
| MicroService-Shared | 561 | 1,074 | extractor فایل‌های `.proto` را نشناخت؛ ۲۰۱ قرارداد gRPC با جست‌وجوی مستقیم جداگانه بررسی شدند |
| ReportQueueProcessor | 285 | 433 | `Program.cs` از extractor symbol نگرفت؛ با خواندن مستقیم بررسی شد |
| Front Sababar / BNPL Store | 1,396 / 620 | 4,247 / 1,621 | graphهای موجود از اجرای قبلی |

هشت graph در `local-projects/graphify-out/merged-graph.json` به ۲۷٬۶۰۱ node و ۶۶٬۶۹۰ edge ادغام شدند؛ ابزار ۶ type declaration هم‌نام بین graphها را به هم مرتبط کرد. این اتصال‌های graph به‌تنهایی اثبات integration در runtime نیستند. گراف ERP کامل نشده و قراردادهای protobuf نیز در graph نیستند.

برای اجرای REA نیز runtime سازگار و نصب موفق بسته لازم است؛ خروجی ابزارها باید با routeها، protobufها، DI، schema و تنظیمات استقرار تطبیق داده شوند. ERP نیازمند graph مستقل/کامل است.

## گپ‌های مسدودکننده‌ی نقشه‌ی یکپارچه

1. metadata نسخه/branch برای ZIPها و دسترسی Azure یا manifest رسمی مخزن/branch؛ آرشیوها history ندارند.
2. Transport gRPC server متناظر با `TransportEndpoint` و سرویس‌های UserAccess/ThirdParty.
3. تعیین اینکه `PaymentEndpoint` روی port 9091 باید PaymentHub باشد؛ People انتظار gRPC دارد ولی host حاضر PaymentHub فقط HTTP/FastEndpoints را نشان می‌دهد.
4. قرارداد backend/ledger/اقساط BNPL، وضعیت واقعی پنل و ارتباط BNPL با PaymentHub/ERP.
5. اپ‌های مستقل صاحب کالا و باربری، اگر خارج از سورس‌های فعلی‌اند؛ ZIP `Saba Logistic` فقط template است.
6. OpenAPI/Swagger یا collection و نمونه‌ی بی‌خطر request/response برای APIهای اپ راننده و APIهای خارجی.
7. ERD/schema/migrations و مالکیت داده‌ی هر DB؛ backup تستی ناشناس‌سازی‌شده برای تطبیق مبلغ‌ها و stateها.
8. state machine بار/بارنامه/پرداخت/قسط، قواعد گردکردن و واحد ریال/تومان، callbackها، queueها و job triggers.
9. rotate/revoke همه‌ی credentialها و کلیدهای ثابت در appsettings/Web.config و بررسی history Git؛ مقادیر در مستندات بازتولید نشوند.

## گام بعدی پیشنهادی

گام بعدی: ناسازگاری‌های config/protocol را با deployment map و ownerهای سرویس تطبیق دهیم؛ بعد schema و stateهای حمل/پرداخت را استخراج کنیم و یک جریان انتها‌به‌انتها از ایجاد حمل تا بارنامه، پرداخت/تسویه و ثبت ERP را با شناسه‌ی correlation بازسازی کنیم. سپس می‌توان مالکیت domain و معماری مقصد را بر مبنای شواهد تعیین کرد. انتخاب معماری و stack در این مرحله تصمیم نهایی نیست.
