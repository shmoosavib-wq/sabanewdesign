# نقشه‌ی اولیه‌ی یکپارچه‌سازی صبابار

تاریخ بررسی: ۲۸ نوامبر ۲۰۲۶

این سند baseline تصمیم‌گیری است، نه طراحی نهایی یا تأیید آمادگی مهاجرت. سورس‌هایی که واقعاً در دسترس بودند بررسی شدند؛ سرویس مستقل Transport و backend مستقل پرداخت هنوز در مجموعه‌ی محلی نیستند.

## آنچه در سورس فعلی دیده شد

| بخش | شاهد موجود | نتیجه‌ی فعلی |
|---|---|---|
| ERP | `ERP/NaraErp/NaraErp.sln` شامل ASP.NET Core MVC، لایه‌های Application/Domain/Persistence، چند API و حدود ۷۰۶ اکشن controller است. persistence به SQL Server وصل می‌شود. | ERP فقط مالی/اداری نیست؛ پوشه‌های Transport، Logistic، DriverLocation، DriverCredit، Commission، Leasing و گزارش‌ها در همان راهکار دیده می‌شوند. مرزهای دامنه با deployment و APIهای متعدد مخلوط شده‌اند و باید با وابستگی واقعی و مالکیت داده تطبیق داده شوند. |
| اپ راننده / Front Sababar | `Front Sababar(new_ver)/src` یک React/TypeScript SPA قدیمی‌تر با routeهای ثبت‌نام، هویت، بار، حرکت، بارنامه، تسویه و پرداخت دارد. دو API client و قراردادهای متعدد Driver/Payment/Saba Service در source دیده می‌شود؛ احراز هویت از cookie/local storage استفاده می‌کند و service worker ثبت می‌شود. | اپ با چند API و قرارداد موجود گره خورده است. نسخه‌ی ZIP، فایل تنظیمات محیطی لازم برای API را ندارد؛ هنوز نمی‌توان قراردادهای API را با backend مستقل تطبیق داد. قابلیت آفلاین واقعی، background location و push باید جداگانه با محصول/موبایل روشن شود. |
| پنل فروشنده/BNPL | `bnpl-store/src` React/TypeScript، با featureهای محصول، سفارش، داشبورد، طرح و اقساط است. `app.config.ts` حالت mock را پیش‌فرض روشن می‌کند. در router فعلی تنها Products فعال است و مسیرهای دیگر به Products برمی‌گردند. | این archive نمای کامل backend پرداخت/اعتبار نیست؛ UI اولیه است و برای ارزیابی محاسبات واقعی اقساط، ثبت دریافت، ledger، reconciliation یا قرارداد backend کافی نیست. |
| پرداخت و اتصال‌های بیرونی | اپ راننده endpointهای Payment را صدا می‌زند؛ ERP تنظیمات اتصال به پرداخت، FinnoTech و سرویس‌های پیام را دارد. | سورس مستقل Payment/Gateway/Transport، قراردادهای API، مستند sandbox و مالکیت اتصال‌ها ارائه نشده‌اند. endpointهای موجود در config به‌تنهایی اثبات نمی‌کنند سرویس‌ها در این سورس پیاده‌سازی شده‌اند. |

استخراج ساختاری Graphify از دو سورس فرانت‌اند ۱٬۳۹۶ گره/۴٬۲۴۷ یال برای اپ راننده و ۶۲۰ گره/۱٬۶۲۱ یال برای `bnpl-store` ساخته است. استخراج ERP به‌خاطر اسناد و PDFهای حجیم در میانه متوقف شد؛ بنابراین برای ERP هنوز graph کامل یا تحلیل call graph نداریم. این شمارش‌ها فقط توصیف ساختار استخراج‌شده‌اند، نه سنجه‌ی کیفیت یا کامل‌بودن محصول.

## تصویر دامنه‌ی یکپارچه

```mermaid
flowchart LR
  Driver[اپ راننده] --> Edge[ورودی/API واحد]
  Seller[پنل فروشنده] --> Edge
  Admin[ERP / پنل عملیات] --> Edge
  Edge --> Identity[هویت، سازمان و دسترسی]
  Edge --> Transport[درخواست حمل، تخصیص، سفر و بارنامه]
  Edge --> Commerce[فروشگاه، کالا، موجودی و سفارش]
  Edge --> Credit[اعتبار، قرارداد و برنامه اقساط]
  Edge --> Payments[دریافت/پرداخت، دفتر مالی و تطبیق]
  Edge --> Shared[اسناد، اعلان، پشتیبانی و گزارش]
  Identity --> Data[(پایگاه تراکنشی)]
  Transport --> Data
  Commerce --> Data
  Credit --> Data
  Payments --> Data
  Shared --> Data
  Payments --> Providers[بانک/درگاه/فینوتک]
  Transport --> Legacy[سرویس‌های فعلی ERP و Transport]
  Legacy --> Events[Outbox / رویدادهای قابل‌اعتماد]
  Events --> Transport
  Events --> Payments
```

این دیاگرام مرز پیشنهادی را نشان می‌دهد؛ وجود این سرویس‌ها در وضعیت فعلی ادعا نمی‌شود.

## پیشنهاد معماری هدف

**اول modular monolith، نه شکستن فوری به microservice.** یک backend با deployment ساده، ولی ماژول‌های دامنه‌ای با قرارداد و مالکیت داده‌ی روشن. برای دامنه‌های مالی و حمل‌ونقل، مرز کد و تراکنش از روز اول جدی باشد. فقط وقتی نیاز عملیاتی مستقل (مقیاس، دسترس‌پذیری، تیم مالک یا چرخه‌ی انتشار جدا) اندازه‌گیری شد، ماژول را به سرویس مستقل جدا کنیم.

- **Backend:** ادامه‌ی C# و ASP.NET Core برای کاهش هزینه‌ی انتقال از ERP؛ baseline جدید را روی .NET 10 LTS بگذاریم، نه runtime فعلی ERP روی .NET 8 که در ۱۰ نوامبر ۲۰۲۶ از پشتیبانی خارج شده است. .NET 10 تا ۱۴ نوامبر ۲۰۲۸ پشتیبانی LTS دارد. نسخه‌ی .NET 11 اکنون STS است؛ انتخاب آن بدون نیاز مشخص به قابلیت جدید، عمر نگهداری کوتاه‌تری می‌دهد. citeturn287633search0turn287633search2
- **Web:** React + TypeScript برای پنل عملیات و فروشنده؛ ابتدا از design system و قرارداد API مشترک استفاده کنیم، نه اینکه همه‌ی صفحه‌ها را در یک SPA بزرگ و یک deployment قفل کنیم.
- **Driver:** قبل از انتخاب native، نیازهای شبکه‌ی ضعیف، ثبت موقعیت در پس‌زمینه، دوربین/مدارک، push و انتشار Android/iOS را با تست میدانی اندازه بگیریم. اگر PWA فعلی این نیازها را برآورده نمی‌کند، یک اپ React Native جدا با قرارداد API مشترک بسازیم؛ backend و قواعد کسب‌وکار مشترک بمانند.
- **داده:** SQL Server را در گام اول نگه داریم تا ریسک مهاجرت ERP و قواعد مالی هم‌زمان نشود. هر ماژول مالک جدول‌ها و migration خودش باشد؛ دسترسی مستقیم ماژول‌ها به جداول یکدیگر ممنوع شود. انتقال DBMS فقط پس از شناخت رویه‌ها، گزارش‌ها، jobها، حجم داده و مجوزها تصمیم‌گیری شود.
- **پرداخت:** جریان پرداخت را به state machine و دفتر ثبت تغییرناپذیر تبدیل کنیم: درخواست، ارجاع به provider، تأیید/رد، callback، idempotency، برگشت، تسویه و reconciliation. تغییر دستی اقساط باید adjustment/audit ثبت کند؛ مبلغ دریافت‌شده‌ی واقعی نباید با بازنویسی بی‌ردپا عوض شود.
- **یکپارچه‌سازی موقت:** برای انتقال تدریجی از ERP، adapter/anti-corruption layer و API نسخه‌دار بسازیم. تغییرات بین ماژول‌ها ابتدا با transaction + outbox قابل‌اعتماد منتشر شوند؛ broker مستقل را تا روشن‌شدن نیاز throughput/async اضافه نکنیم.
- **هویت و امنیت:** OIDC/SSO، نقش و مجوز مبتنی بر سازمان/شعبه/مالکیت، audit trail، مدیریت secret از خارج repo، rotation و سیاست داده‌ی حساس. نقش راننده، فروشنده، عملیات، مالی و مدیر سیستم از هم جدا شود.
- **پایش و آزمون:** log/trace/metric مشترک، correlation ID، dashboard خطا و latency؛ contract test برای adapterها، integration test روی SQL Server واقعیِ تستی و E2E برای جریان‌های حیاتی از سفارش تا حمل و تسویه.

## مسیر مهاجرت کم‌ریسک

1. **کشف و ایمن‌سازی:** گرفتن تمام repoها، API spec، ERD/backup بی‌نام‌سازی‌شده، فهرست jobها و integrationها؛ rotate کردن credentialهای ثابت موجود در config ERP؛ تهیه‌ی baseline آزمون و snapshot داده‌ی تست.
2. **نقشه‌ی دامنه و داده:** برای هر فرآیند owner، state، منبع حقیقت، actor، مجوز، side effect، report و SLA را مشخص کنیم. ابتدا Transport، سفارش/اعتبار، پرداخت و settlement را end-to-end ترسیم کنیم.
3. **تصمیم‌های معماری:** ADR برای monolith/module boundaries، auth، data ownership، API versioning، mobile strategy، observability، hosting و release؛ تصمیم‌ها با تیم عملیات/مالی/امنیت تأیید شوند.
4. **بستر جدید و pilot:** ساخت pipeline، environments، identity، audit، API contracts و یک ماژول read-only یا کم‌ریسک. داده‌ی اصلی هنوز در ERP بماند.
5. **Strangler migration:** یک جریان را در هر مرحله منتقل کنیم؛ read model/adapter را با داده‌ی ERP تطبیق دهیم، shadow comparison و آزمون مالی/عددی اجرا کنیم، سپس ترافیک را کنترل‌شده جابه‌جا کنیم.
6. **بازنشستگی:** هر endpoint، گزارش و job قدیمی پس از تطبیق، مانیتور دوره‌ای و تأیید مالک کسب‌وکار خاموش شود؛ یک تاریخ پایان و rollback روشن داشته باشد.

## اطلاعات لازم برای طراحی نهایی

- مخزن و نسخه‌ی دقیق سرویس‌های Transport، backend اپ راننده، payment orchestration/gateway، APIهای ERP و هر admin frontend؛ ZIP فعلی تاریخچه و شاخه ندارد.
- OpenAPI/Swagger، قرارداد callbackها، sandbox ارائه‌دهنده‌ها، زمان‌بندی jobها، webhookها و فهرست سامانه‌های بیرونی.
- ERD و backup تستی بی‌نام‌سازی‌شده، مالکیت DB، حجم/رشد، retention، گزارش‌ها، stored procedureها و حساسیت/محدودیت داده.
- نقش‌های کاربری و سازمانی، جریان‌های مورد تأیید کسب‌وکار، مقررات مالی/حقوقی و تعریف دقیق خطا/اصلاح در دریافت، قسط، refund و settlement.
- حجم و اوج بار، ساعات پیک، SLA/RTO/RPO، شبکه و دستگاه‌های واقعی راننده، نیاز آفلاین و policy انتشار موبایل.
- محیط میزبانی، CI/CD، observability، تیم‌های مالک هر حوزه و توان نگهداری استک جدید.

## اقدام فوری امنیتی

در `ERP/NaraErp/NaraErp.Presentation/appsettings.json` credentialهای ثابت و ظاهراً عملیاتی (از جمله دسترسی دیتابیس با سطح بالا و کلیدها/توکن‌های سرویس) وجود دارند. مقادیر عمداً در این سند تکرار نشده‌اند. فرض کنید افشا شده‌اند: فوراً rotate/revoke کنید، دسترسی دیتابیس را به حساب حداقلی سرویس کاهش دهید، credential را از فایل tracked خارج و در secret store/environment قرار دهید، و تاریخچه‌ی Git را برای نشت‌های قدیمی بررسی کنید. پاک‌کردن مقدار از نسخه‌ی فعلی به‌تنهایی credential افشاشده را باطل نمی‌کند.

