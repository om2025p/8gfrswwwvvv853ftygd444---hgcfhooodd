# سپر دانلود — مستند بیلد و هش نصب (APK Build Record)

- نام برنامه: سپر دانلود (Download Shield)
- نام بسته: `com.emarat.downloadshield`
- نسخه: `1.3.0` (versionCode 5)
- نوع بیلد: debug
- تاریخ بیلد (UTC): 2026-12-13
- محل ساخت: GitHub Actions (پروژهٔ همین مخزن) — run `49170231716`
- تفاوت با نسخهٔ قبل: **فقط آدرس سرور پیش‌فرض** → `https://emarat-bot-production.up.railway.app`
- نام فایل خروجی: `app-debug.apk`
- حجم: `6,680,851` بایت (≈ 6.37 MB)
- **SHA-256:** `4d948bce352b17e9adb191ece103d5c517d908747bd37a98958cf4ca6ad82688`

## تأیید هش نصب (Verify)

```sh
sha256sum DownloadShield_v130.apk
```

باید برابر باشد با:

```
4d948bce352b17e9adb191ece103d5c517d908747bd37a98958cf4ca6ad82688
```

## نکته
- این همان اپ موجود است؛ فقط `DEFAULT_SRV_URL` به دامنهٔ جدید تغییر کرده و یک migration برای آدرس قدیمیِ ذخیره‌شده در localStorage اضافه شده است.
- اگر نسخهٔ نصب‌شدهٔ قبلی با کلید دیگری امضا شده باشد، برای نصب این بیلد debug ابتدا آن را حذف کنید.
