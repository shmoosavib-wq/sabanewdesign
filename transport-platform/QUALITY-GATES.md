# کیفیت توسعه

این پروژه از دروازه‌های کیفیت سبک و قابل اجرای محلی استفاده می‌کند تا تیم کوچک بتواند قبل از تحویل هر تغییر، نتیجه‌ای تکرارپذیر داشته باشد.

## رابط React

```powershell
cd ui
npm run quality
```

- `lint`: اجرای ESLint برای خطاهای JavaScript/JSX، قواعد Hook و خطاهای رایج React.
- `format:check`: کنترل قالب‌بندی با Prettier بدون بازنویسی فایل‌ها.
- `build`: تولید bundle نهایی در `src/Api/wwwroot/assets`.

## بک‌اند C#

```powershell
dotnet build src/Api/Api.csproj
dotnet test tests/Transport.Tests/Transport.Tests.csproj --no-restore
```

`Directory.Build.props` تحلیل‌گرهای رسمی .NET، nullable reference types، deterministic build و بررسی code style را برای همهٔ پروژه‌های C# فعال می‌کند.

## قواعد طراحی کد

- endpoint فقط HTTP و تبدیل ورودی/خروجی را مدیریت می‌کند؛ تصمیم‌های کسب‌وکار در ماژول دامنه می‌مانند.
- هر کامپوننت React یک مسئولیت دارد و state مشترک فقط از طریق props یا hook مشخص منتقل می‌شود.
- دادهٔ واقعی، رمز عبور و اطلاعات شخصی در fixture یا log وارد نمی‌شود.
- برای هر رفتار قابل مشاهده، مسیر موفق و خطا در تست پوشش داده می‌شود.
- هشدارهای analyzer فعلاً مانع build نیستند؛ در هر مرحله باید هشدارهای جدید بررسی و دلیل آن ثبت شود.
