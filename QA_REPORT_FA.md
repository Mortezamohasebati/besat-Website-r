# گزارش اصلاح و آزمون پروژه بعثت

## پیگیری اصلاحات در checkout فعلی — ۱۴۰۵/۰۹/۲۹

در اجرای build، نسخهٔ فعلی از نبود اجباری مسیر مرورگر Chromium در تنظیم Playwright و ناهماهنگی assertion یک تست URL با قرارداد تابع برخورد داشت. اصلاح‌ها مستقیماً در سورس همین checkout انجام شدند. بازآزمایی فرانت‌اند پس از نصب تمیز وابستگی‌ها:

| آزمون | نتیجه |
|---|---|
| `npm ci` | موفق؛ lockfile قابل نصب استاندارد است |
| `npm run typecheck` | موفق |
| `npm run lint` | موفق |
| `npm run test` | موفق: ۱۳۴ فایل، ۵۳۳ تست |
| Next.js production build | موفق با Next.js 16.5.3 و پوشهٔ build ایزوله |
| `npm audit` | موفق؛ صفر آسیب‌پذیری شناخته‌شده |
| Playwright `--list` | تنظیم اجرا بارگذاری شد و ۵۶ تست را شناسایی کرد |

برای رفع ۶۵ هشدار موجود در lockfile، Next.js و افزونه‌های Tiptap هم‌نسخه به نسخه‌های اصلاح‌شده ارتقا یافتند و وابستگی‌های سازگار دیگر نیز به‌روزرسانی شدند. آزمون مرورگر اجرا نشد، چون باینری Chromium در محیط موجود نیست و دریافت آن از CDN با محدودیت منطقه‌ای مواجه شد. تست‌های Django در این پیگیری روی checkout فعلی اجرا نشدند.

**تاریخ:** ۱۴۰۵/۰۹/۲۳  
**مبنای کار:** `besat-Website-panorama-menu-fixed.zip`

## اصلاح‌های اعمال‌شده

### ۱) نمایش پانوراما در تور عمومی و لابی
- یک تابع مشترک برای نرمال‌سازی URL فایل‌های رسانه اضافه شد.
- آدرس‌های داخلی Docker مانند `http://backend:8000/media/...` به مسیر هم‌مبدأ `/media/...` یا دامنه عمومی تنظیم‌شده تبدیل می‌شوند تا مرورگر بازدیدکننده به hostname داخلی Docker وابسته نباشد.
- این اصلاح هم در صفحه عمومی `/virtual-tour/[slug]` و هم در سرویس دریافت صحنه‌های لابی اعمال شد.
- آدرس CDN خارجی—even اگر مسیر آن با `/media/` شروع شود—دست‌نخورده می‌ماند.
- URLهای نامعتبر یا با پروتکل ناامن به Viewer عبور داده نمی‌شوند.
- تست رگرسیون برای میزبان داخلی، دامنه عمومی، CDN و ورودی ناامن اضافه شد.

### ۲) اسکریپت ورودی بک‌اند و سرویس‌های یک‌باره Docker
- `set -eu` در `backend/entrypoint.sh` فعال شد تا خطاهای فرمان‌های آغاز سرویس باعث ادامه اجرای ناقص نشوند.
- وقتی Compose فرمان مستقلی مانند `migrate` یا `collectstatic` می‌فرستد، entrypoint همان فرمان را اجرا می‌کند و با کد خروج واقعی خاتمه می‌یابد؛ دیگر به‌اشتباه وارد Gunicorn نمی‌شود.
- فرمان تکراری entrypoint از سرویس بک‌اند در Compose توسعه حذف شد تا اجرای بازگشتی اسکریپت رخ ندهد.
- سه تست رگرسیون برای اجرای فرمان یک‌باره، راه‌اندازی عادی Gunicorn و توقف هنگام شکست پیش‌بررسی اضافه شد.

### ۳) اجرای فرانت‌اند در محیط توسعه
- سرویس فرانت‌اند در `docker-compose.yml` اکنون `npm run dev` را اجرا می‌کند، نه `npm run start` که سرور production است.
- healthcheck برای فرانت‌اند اضافه شد.
- `frontend/Dockerfile.dev` به یک تصویر توسعه واقعی تبدیل شد: نصب وابستگی‌ها، کپی سورس و اجرای Next.js dev server.
- حداقل نسخه Node در `package.json` و lockfile برابر `22.22.2` ثبت شد و `frontend/.nvmrc` نیز اضافه شد.

### ۴) منوی داشبورد و مشاهده‌پذیری
- منوی موبایل و نوار بالای داشبورد در ZIP مبنا از قبل پیاده‌سازی شده بودند: منوی موبایل Portal و قفل اسکرول دارد؛ نوار بالا sticky است و سایدبار دسکتاپ نیز sticky است.
- تست چرخه باز/بسته/بازشدن مجدد منوی موبایل در پروژه موجود بود. کد منو را بی‌دلیل بازنویسی نکردم؛ اجرای Vitest آن به‌دلیل محدودیت نصب وابستگی‌ها در این محیط ممکن نشد.
- لاگ ساختاریافته JSON، شناسه پیگیری درخواست و پالایش کلیدهای حساس از قبل در بک‌اند وجود داشتند و حفظ شدند.

## آزمون‌هایی که واقعاً اجرا شدند

| آزمون | نتیجه |
|---|---|
| `sh -n backend/entrypoint.sh` | موفق |
| تست‌های `apps.core.test_entrypoint` با `unittest` | ۳ از ۳ موفق |
| آزمون مستقل رفتار و امنیت URL رسانه | ۲۲ از ۲۲ موفق |
| بررسی strict TypeScript برای تابع URL و ماژول ایمنی URL | موفق |
| بررسی نحوی ۵ فایل TypeScript/TSX تغییرکرده | موفق |
| `python compileall` برای کد بک‌اند | موفق؛ بررسی نحو، نه اجرای Django |
| `node --check` برای اسکریپت‌های اجرایی فرانت‌اند | موفق |
| parse فایل‌های `docker-compose.yml` و `docker-compose.prod.yml` | موفق؛ به‌ترتیب ۳ و ۵ سرویس |
| parse فایل‌های `package.json` و `package-lock.json` | موفق |
| بررسی قواعد کلیدی Compose و وابستگی migrate/collectstatic | موفق |

در آرشیو نهایی ۵۵ فایل تست بک‌اند و ۱۳۴ فایل تست فرانت‌اند وجود دارد. این اعداد تعداد **فایل‌های تست** هستند، نه تعداد test caseهای اجراشده.

## آزمون‌هایی که در این محیط قابل اجرا نبودند

این موارد را موفق اعلام نمی‌کنم:
- اجرای کامل Vitest، ESLint، `next build` و تست‌های Playwright؛ نصب وابستگی‌ها با `npm ci` به‌دلیل عدم دسترسی شبکه به registry و خطای `EAI_AGAIN` کامل نشد.
- تست‌های کامل Django، `manage.py check` و migration واقعی؛ Django/DRF در محیط اجرا نصب نبودند.
- build و اجرای واقعی Docker Compose؛ Docker CLI در محیط اجرا موجود نبود.
- تست end-to-end مرورگر و بررسی واقعی بارگذاری تصویر از رسانه؛ نیازمند اجرای سرویس‌ها و فایل واقعی پانوراما روی سیستم میزبان است.

## اجرای آزمون‌های کامل روی ویندوز

پس از تهیه نسخه پشتیبان از پوشه فعلی، ZIP را در پوشه پروژه استخراج و در PowerShell اجرا کن:

```powershell
cd "D:\01_Projects\New folder\New folder\besat-Website"
docker compose config --quiet
docker compose up -d --build
docker compose ps
docker compose logs --tail=200 backend frontend

docker compose exec backend python manage.py check
docker compose exec backend python manage.py makemigrations --check --dry-run
docker compose exec backend python manage.py test --settings=config.settings.test

docker compose exec frontend npm run typecheck
docker compose exec frontend npm run lint
docker compose exec frontend npm run test
```

برای آزمون build فرانت‌اند، ابتدا سرویس توسعه فرانت‌اند را متوقف کن تا دو فرآیند روی پوشه `.next` هم‌زمان ننویسند:

```powershell
docker compose stop frontend
docker compose run --rm --no-deps frontend npm run build
docker compose up -d frontend
```

بعد از بالا آمدن سرویس‌ها، این مسیرها را دستی بازبینی کن:

- `http://localhost:3000/dashboard/admin`
- `http://localhost:3000/dashboard/admin/virtual-tour`
- `http://localhost:3000/virtual-tour`

برای تست پانوراما، یک تور منتشرشده با تصویر موجود را هم از لابی و هم با لینک عمومی خودش باز کن. در DevTools مرورگر، درخواست تصویر باید به دامنه قابل‌دسترسی سایت یا مسیر هم‌مبدأ `/media/...` برود؛ نباید به `backend:8000` اشاره کند.

**مهم:** برای حفظ داده‌های فعلی، از `docker compose down -v` استفاده نکن؛ این فرمان volume دیتابیس را هم حذف می‌کند. هیچ migration یا آزمون روی دیتابیس واقعی کاربر در این محیط اجرا نشده است.
