# یادداشت بازیابی پروژه بعثت

در فایل ZIP اولیه، ۴۲۸ فایل tracked از Git وجود نداشتند؛ از جمله:
- مسیرهای واقعی App Router پنل مدیریت زیر `frontend/src/app/dashboard/`
- مسیرهای BFF زیر `frontend/src/app/api/`
- لایه API، سرویس‌ها، احراز هویت، URL امن رسانه و انواع داده در `frontend/src/lib/` و `frontend/src/services/`
- تست‌ها و ابزارهای بررسی فرانت‌اند

این فایل‌ها از تاریخچه Git همان پروژه بازیابی شده‌اند؛ فایل‌های موجود و تغییرات فعلی پروژه عمداً بازنویسی نشده‌اند.

## مسیر پنل مدیریت
ورود: `/login`
پنل مدیر کل: `/dashboard/admin`
پنل مدیر محتوا: `/dashboard/content-manager`
پنل والدین: `/dashboard/parents`

دسترسی‌ها باید از سمت Django نیز بررسی شوند؛ مخفی‌کردن لینک در منو به‌تنهایی مجوز امنیتی محسوب نمی‌شود.

## قرارداد تصویر و API
- درخواست‌های مرورگر به API باید از مسیر هم‌مبدأ `/api/backend/` عبور کنند.
- فایل‌های آپلودشده Django از مسیر `/media/` ارائه می‌شوند و Next.js باید این مسیر را به backend proxy کند.
- در Docker، آدرس داخلی backend برای فرانت‌اند باید `http://backend:8000/api` باشد، نه `localhost` یا `127.0.0.1`.
- در build تولیدی، مقدار `BESAT_BACKEND_API_URL` باید هنگام build به‌عنوان build arg تنظیم شود؛ rewrite رسانه در `next.config.ts` زمان build تعیین می‌شود.
- پوشه/volume رسانه backend باید در استقرار حفظ شود؛ حذف یا mount اشتباه آن باعث ناپدیدشدن تصاویر قبلی می‌شود.

## راه‌اندازی محلی
از ریشه پروژه:
`docker compose up --build`

برای محیط production، فایل `frontend/.env.production.example` و `deploy/production.compose.env.example` را تکمیل کنید و قبل از build، `NEXT_PUBLIC_SITE_URL` و `BESAT_BACKEND_API_URL` را در محیط build تنظیم کنید.

## وضعیت اعتبارسنجی
این بسته از نظر وجود فایل‌ها و مسیرهای بازیابی‌شده بررسی شده است. تست TypeScript، build و تست مرورگر در این محیط اجرا نشده‌اند؛ چون `node_modules` نصب نبود و دسترسی نصب وابستگی‌ها در این مرحله فراهم نشد. بنابراین این بسته را «بازیابی ساختار سورس» بدانید، نه تأیید نهایی اجرای production.
