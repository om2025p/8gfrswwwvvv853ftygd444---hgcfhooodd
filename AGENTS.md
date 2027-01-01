# Project: 8gfrswwwvvv853ftygd444---hgcfhooodd

> ## 🚨 اول این را بخوان — اگر سرور ریست شد
> **`PROJECT-STATE.md`** در ریشهٔ مخزن، وضعیت کامل کار جاری، تصمیم‌های گرفته‌شده،
> باگ‌های رفع‌شده و قدم بعدی را دارد. **قبل از هر کاری آن را بخوان.**
>
> خلاصهٔ ۳۰ ثانیه‌ای: کار جاری **بازطراحی رابط کاربری شجره‌نامه** است.
> `family-lab/index.html` (آزمایشگاه ۵ تب با ویرایش کامل) و
> `tree-samples/m1..m6.html` (۶ مدل رسم درختی) تحویل داده شده و
> **منتظر انتخاب کاربر** هستیم تا مدل برنده در `family/index.html` اصلی پیاده شود.

- This project is a personal activity tracker.
- Deployment is targeted at Netlify (https://netlify.app).
- All UI text must avoid sensitive keywords like "gym" or "varzesh" (ورزش) in titles or metadata.
- Repository is Public to allow Netlify builds.

> 🧭 **قوانین اساسی (به ترتیب اولویت):**
> ۱. [افزودن ابزار جدید و پشتیبان‌گیری دوگانه](#-قانون-اساسی-افزودن-ابزار-جدید-و-سیستم-پشتیبانگیری-the-pwa-development-constitution)
> ۲. [اتوماسیون‌های آینده](#-قانون-اساسی-طراحی-و-توسعه-اتوماسیونهای-آینده-the-automation-constitution)
> ۳. [کارکرد آفلاین واقعی](#-قانون-کارکرد-آفلاین-واقعی-true-offline--no-vpn-rule)
> ۴. [**دکمهٔ به‌روزرسانی — الزامی برای هر اپ جدید**](#-قانون-اساسی-دکمهٔ-بهروزرسانی-سراسری-the-refresh-button-constitution)
> ۵. [**کارایی اسکرول — ممنوعیت‌های انیمیشن و تایمر**](#-قانون-کارایی-اسکرول-scroll-performance-rule)
> ۶. [**یادآوری امنیتی — فقط پایان پروژه**](#-قانون-یادآوری-امنیتی-پایان-پروژه-the-end-of-project-security-reminder)

---

## 📜 قانون اساسی افزودن ابزار جدید و سیستم پشتیبان‌گیری (The PWA Development Constitution)

هر زمان که ابزار جدیدی به پروژه اضافه می‌شود یا ابزارهای موجود ارتقا می‌یابند، رعایت قوانین زیر الزامی است:

### ۱. سیستم پشتیبان‌گیری دوگانه (Dual-Backup System)
هر اپلیکیشن که دارای بخش دانلود بکاپ یا خروجی داده (JSON/Export) و بازیابی (Import/Restore) است، باید مجهز به پشتیبان‌گیری دوگانه باشد:
- **پشتیبان محلی (آفلاین/همیشگی):** دانلود فایل JSON روی حافظه دستگاه کاربر.
- **پشتیبان ابری گیت‌هاب (هیبریدی/در صورت آنلاین بودن):** آپلود مستقیم فایل به مخزن گیت‌هاب شخصی کاربر از طریق API گیت‌هاب.

### ۲. امنیت اطلاعات گیت‌هاب (Security First)
به هیچ وجه نباید توکن یا مشخصات گیت‌هاب کاربر درون کدهای پروژه نوشته (Hardcode) شود.
- اطلاعات ورود گیت‌هاب باید از طریق یک پنجره تنظیمات (Settings Modal) شیک با زدن دکمه چرخ‌دنده ⚙️ از کاربر دریافت شده و **فقط و فقط** در `localStorage` شخصی مرورگر خود کاربر با کلیدهای زیر ذخیره شود:
  - `github_backup_token`
  - `github_backup_repo`
  - `github_backup_branch`
  - `github_backup_filepath`

### ۳. الگوی کد جاوااسکریپت برای آپلود در گیت‌هاب
تمام اپلیکیشن‌ها باید از تابع استاندارد زیر برای آپلود استفاده کنند تا هماهنگی کامل حفظ شود:

```javascript
async function uploadToGitHub(contentString, fileName) {
    const token = localStorage.getItem("github_backup_token");
    const repo = localStorage.getItem("github_backup_repo");
    const branch = localStorage.getItem("github_backup_branch") || "main";
    let filePath = localStorage.getItem("github_backup_filepath");

    if (!token || !repo) return { success: false, message: "تنظیمات گیت‌هاب کامل نیست." };

    if (!filePath) {
        filePath = `backups/${fileName}`;
    } else if (filePath.endsWith("/")) {
        filePath += fileName;
    }

    const url = `https://api.github.com/repos/${repo}/contents/${filePath}`;
    const headers = {
        "Authorization": `token ${token}`,
        "Accept": "application/vnd.github.v3+json"
    };

    try {
        let sha = null;
        try {
            const checkRes = await fetch(`${url}?ref=${branch}`, { headers });
            if (checkRes.status === 200) {
                const fileData = await checkRes.json();
                sha = fileData.sha;
            }
        } catch (e) {}

        const base64Content = btoa(unescape(encodeURIComponent(contentString)));
        const body = {
            message: `بکاپ خودکار برنامه - ${new Date().toLocaleString('fa-IR')}`,
            content: base64Content,
            branch: branch
        };
        if (sha) body.sha = sha;

        const putRes = await fetch(url, {
            method: "PUT",
            headers: { ...headers, "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });

        return putRes.ok ? { success: true } : { success: false, message: "خطا در آپلود" };
    } catch (err) {
        return { success: false, message: err.message };
    }
}
```

### ۴. قوانین بعد از بازیابی اطلاعات
- بلافاصله پس از پارس موفقیت‌آمیز داده‌های دریافتی، حتماً متد `saveData()` صدا زده شود تا داده‌ها فوراً در `localStorage` ثبت و دائم شوند.
- مقدار فایل اینپوت (`event.target.value = '';`) ریست شود تا امکان آپلود مجدد همان فایل بدون تداخل فراهم باشد.
- در صورت وجود سیستم `cloud-sync.js` در برنامه، متد `window.EmaratCloudSync.push()` صدا زده شود تا آخرین داده‌ی بازیابی شده روی ابر هم همگام‌سازی شود.

---

## 🦾 قانون اساسی طراحی و توسعه اتوماسیون‌های آینده (The Automation Constitution)

وقتی قرار است یک اتوماسیون خودکارساز جدید برای سایر برنامه‌ها (مانند صندوق‌های ثبت درصد ۱ تا ۶ در کارگزاری مفید یا سایر کارگزاری‌ها نظیر آگاه، فارابی و...) پیاده‌سازی شود، برای پیشگیری کامل از خطاهای پلتفرمی گیت‌هاب و گرفتن بهترین نتیجه، رعایت قوانین طلایی زیر الزامی است:

### ۱. عبور ایمن از خطاهای کلاسیک و تجربیات گران‌بهای صندوق ۵:
- **تغییر از حالت Wait Networkidle به Load:** کارگزاری‌ها از سوکت‌های قیمت‌گذاری زنده (WebSocket) و ترکرهای تبلیغاتی مداوم استفاده می‌کنند که ترافیک شبکه را هرگز صفر نمی‌کنند. پس همواره برای دستور ناوبری <code>wait_until</code> به جای <code>networkidle</code> از مقدار <code>load</code> استفاده کنید تا سرور گیت‌هاب اکشنز معطل نمانده و تایم‌اوت ۴۵ ثانیه‌ای نخورد.
- **تغییر User Agent به مرورگر مدرن موبایل:** برای پیشگیری از باز شدن پاپ‌آپ‌ها و کادرهای اخطار مسدودکننده‌ای چون «سیستم عامل شما قدیمی است و به Safari 15 نیاز دارد»، همواره User Agent کانتکست Playwright را بر روی گوگل کروم موبایل مدرن (مانند نسخه ۱۲۴ روی اندروید ۱۳) تنظیم کنید.
- **بافر زمانی بارگذاری (Hydration Buffer):** در فریم‌ورک‌های وب مدرن، تگ‌های صفحه ابتدا لود شده و چند ثانیه بعد اعداد واقعی از سرور خوانده شده و تزریق می‌شوند. همواره قبل از شروع به خواندن اعداد، یک تاخیر ۸ الی ۱۰ ثانیه‌ای (<code>time.sleep(8)</code>) اعمال کنید.
- **موتور استخراج داده دوگانه‌سوز (Dual-Strategy Extraction):** هرگز فقط به پیمایش لایه‌های ثابت درختی DOM تکیه نکنید، زیرا با تغییرات جزئی ظاهر سایت مفید خراب می‌شوند. همواره استراتژی اول خود را بر روی اسکن مستقیم رشته متنی نمایان صفحه (Viewport Text Stream Reader) بر اساس کلمه کلیدی نماد و نماد بعدی قرار دهید و استراتژی دوم را به عنوان پشتیبان لایه‌ای DOM بگذارید.
- **تیک زدن خودکار دکمه Trust Device:** همواره قبل از ارسال فرم حاوی کد تایید ورود (OTP)، چک‌باکس مربوط به «تایید دو مرحله برای این سیستم لازم نیست» را بیابید و تیک بزنید تا سشن ذخیره شده دائمی شود.

### ۲. سیستم ادغام دوطرفه امن (Resilient Two-Way Merge Engine):
در اتصال خودکار بکاپ گیت‌هاب به فرانت‌اند PWA، هرگز دیتابیس لوکال گوشی کاربر را به طور کامل جایگزین (اوروایت) نکنید، زیرا این کار باعث پاک شدن تاریخچه‌های ارزشمندی می‌شود که پیش‌تر کاربر دستی وارد کرده است. همواره فرآیند ادغام را به صورت دوطرفه بر اساس برچسب زمانی (Timestamp) دقیق ثانیه‌ای بنویسید تا فقط رکوردهای جدید ربات به رکوردهای قدیمی گوشی اضافه شوند و تکراری‌ها فیلتر شوند.

### ۳. مکانیزم OTP تعاملی تلگرام:
برای بخش‌هایی از اتوماسیون که ورود دو مرحله‌ای فعال است، یک سیستم شنود زنده ۳ دقیقه‌ای از طریق متد رسمی <code>getUpdates</code> تلگرام بنویسید تا کاربر بتواند در صدم ثانیه با ریپلای کد تایید، ربات را عبور دهد.

### ۴. ساختار گزارش‌دهی پیروزی و خطا:
همواره اسکرین‌شات‌ها را در فایل <code>.gitignore</code> فیلتر کنید تا حجم مخزن زیاد نشود. در تلگرام، گزارش‌ها را به صورت زیبا همراه با ایموجی‌های مناسب (📊، 💰، 🤖)، مقایسه درصدها و اعلام وضعیت همگام‌سازی ابری و محلی ارسال کنید.

### ۵. همگام‌سازی خودکار و آنی فرانت‌اند با گیت‌هاب (Real-time Background GitHub Auto-Sync):
در تمامی برنامه‌های ثبت درصد و اتوماسیون‌ها، هر زمان کاربر اقدامی انجام داد که منجر به تغییر داده‌ها گردید (مانند افزودن درصد جدید، حذف، بازیابی، تغییر هدف یا یادداشت)، حتماً تابع ذخیره‌سازی (`saveData`) باید به یک مکانیزم ارسال هوشمند با تاخیر کنترل‌شده (Debounce) مجهز باشد تا آخرین داده‌های تجمیعی برنامه به صورت خودکار و بی‌سروصدا در پس‌زمینه به فایل بکاپ مربوطه در گیت‌هاب (مثلاً `gold5/gold5_backup.json`) آپلود شوند و نیازی به فشردن دستی دکمه ذخیره نباشد.

---

## 🌐 قانون کارکرد آفلاین واقعی (True Offline / No-VPN Rule)

**مشکل ریشه‌ای:** هر `<link rel="stylesheet">` یا `<script src>` که به یک دامنه‌ی خارجی مسدود در ایران اشاره کند (مثل `cdnjs.cloudflare.com`، `fonts.googleapis.com`، `fonts.gstatic.com`، `ajax.googleapis.com`، `unpkg.com`، `jsdelivr.net`)، یک منبع **Render-Blocking** است. بدون VPN، مرورگر تا ۳۰+ ثانیه روی اتصال Hang می‌کند و صفحه **سفید** می‌ماند. Service Worker هم نمی‌تواند نجات دهد چون فقط منابع هم‌دامنه (`same-origin`) را کش می‌کند.

**قانون طلایی:** هیچ صفحه‌ای نباید هیچ وابستگی خارجی برای رندر داشته باشد. همه‌ی کتابخانه‌ها باید در پوشه‌ی `vendor/` میزبانی شوند و مسیرها **نسبی** باشند.

**ساختار استاندارد vendor:**
```
vendor/fontawesome/css/all.min.css          # + webfonts/*.woff2 (فقط woff2، ارجاع ttf حذف شود)
vendor/jszip/jszip.min.js
vendor/inter/inter.css                       # + fonts/*.woff2 (فقط latin/latin-ext)
```
مسیر استفاده از هر زیرپوشه: `../vendor/...`

**چک‌لیست پس از هر تغییر:**
1. `grep -rnE '<(link|script)[^>]*(href|src)="https?://(cdnjs|fonts\.googleapis|fonts\.gstatic|unpkg|jsdelivr)' --include=*.html .` باید **صفر** نتیجه بدهد.
2. منابع جدید `vendor/` باید به آرایه‌ی `ASSETS` در `sw.js` اضافه شوند.
3. `CACHE_NAME` در `sw.js` باید bump شود (مثلاً `v56` → `v57`) تا کش قدیمی پاک شود.
4. `preconnect`/`dns-prefetch` بی‌خطرند (Render-Blocking نیستند) ولی برای پاکیزگی حذف شوند.
5. تست واقعی: سرور محلی را بالا بیاور، صفحه را باز کن، سرور را **خاموش** کن و رفرش کن — باید از کش بیاید.

**هشدار داده:** تغییر مسیر CSS/JS هیچ تأثیری روی `localStorage`/`IndexedDB`/`cloud-sync` ندارد و داده‌های کاربر دست‌نخورده می‌مانند.

### ⚠️ باگ خطرناک سرویس‌ورکر: ترتیب `install` و `activate`
در `sw.js` فعلی، `activate` **همه‌ی کش‌های قدیمی را حذف می‌کند** و `install` هم با `Promise.allSettled` خطای تک‌فایل را نادیده می‌گیرد. اگر شبکه نیمه‌کاره قطع شود، ممکن است کش جدید **ناقص** بماند و کش قدیمی هم پاک شده باشد → **صفحه سفید تا اتصال بعدی**.

**قانون:** تا وقتی شمارش موفق `cache.add` در `install` به حد آستانه نرسیده، کش قدیمی پاک نشود؛ یا حداقل `./index.html` و `./sw.js` تضمین شوند.

**نکته مهم:** هیچ‌کدام از اپ‌های زیرمجموعه (`gold/`، `gym/`، `profit-calculator/`) نباید `sw.js` مستقل داشته باشند؛ فقط سرویس‌ورکر ریشه (`/sw.js`) مجاز است. سرویس‌ورکر تکراری در زیرپوشه، دامنه‌ی کش را می‌شکند و آفلاین را غیرقابل‌پیش‌بینی می‌کند.

### 🖥️ میزبانی فعلی: GitHub Pages (علت نیاز به VPN)
- سایت روی `https://om2025p.github.io/8gfrswwwvvv853ftygd444---hgcfhooodd/` سرو می‌شود (تأییدشده با Pages API: `status=built`، `cname=None`).
- **دامنه `github.io` در ایران فیلتر است**؛ به همین دلیل بدون VPN حتی با کش سالم، **بار اول** صفحه بالا نمی‌آید.
- `AGENTS.md` می‌گوید هدف Netlify است، ولی هیچ `netlify.toml` یا ورک‌فلوی Netlify در مخزن نیست و سایت قدیمی `emarat-digital.netlify.app` هم `404` می‌دهد.
- **راه‌حل بدون VPN:** انتقال میزبانی به یک دامنه‌ی غیرفیلتر (Netlify/Cloudflare Pages). چون مسیرها نسبی‌اند، فقط کافی است مخزن به آن سرویس وصل شود؛ **داده‌های کاربر روی دامنه‌ی جدید از صفر شروع می‌شود** (چون `localStorage` به دامنه گره خورده) — پس باید از کاربر بکاپ JSON گرفته شود.

---

## 🔄 قانون اساسی دکمهٔ «به‌روزرسانی» سراسری (The Refresh-Button Constitution)

### قانون ۱ — هر اپ جدید باید این دکمه را داشته باشد
**هر صفحهٔ HTML جدید** که به این مخزن اضافه می‌شود (چه اپ کامل، چه صفحهٔ فرعی مثل `price.html` یا `total.html`) **باید** یک تگ زیر را داشته باشد، دقیقاً **یک بار** و بلافاصله قبل از `</body>`:

```html
<script src="../refresh-button.js"></script>
```

- برای صفحات **ریشه** (مثل `index.html` پورتال): `src="refresh-button.js"` **بدون** `../`
- برای صفحات داخل زیرپوشه: `src="../refresh-button.js"`
- **هرگز** دو بار تزریق نکن (`grep -c "refresh-button.js" <page>` باید دقیقاً **۱** باشد). تزریق با `rfind('</body>')` انجام می‌شود، نه `replace`.

### قانون ۲ — رفتار اجباری: «از زیر لبهٔ صفحه بیرون می‌آید»
دکمه **نباید** شناور و نیمه‌پیدا باشد. رفتار استاندارد و **غیرقابل‌تغییر** این است:

| ویژگی | مقدار الزامی |
|---|---|
| موقعیت | `position: fixed` — با اسکرول **جابه‌جا نمی‌شود** |
| حالت پیش‌فرض | **کاملاً پنهان** زیر لبه: `transform: translate3d(0,110%,0)` |
| شرط بیرون آمدن | فقط **اسکرول اضافه رو به پایین** وقتی کاربر در **کف صفحه** است |
| آستانه | **۲ برخورد متوالی** `wheel`/`touchmove` در کف (شمارنده `bottomHits`) |
| بازگشت خودکار | **۵ ثانیه** (`REVEAL_MS`) بعد از نمایش |
| انیمیشن | `transform .32s cubic-bezier(.22,.9,.3,1)` |
| `z-index` | `2147483000` |

**منطق تشخیص کف صفحه:**
- `wheel` با `deltaY > 0` → اگر `scrollTop + clientHeight >= scrollHeight - 3` بود، `bottomHits++`
- `touchmove` با `dy = touchY - clientY > 0` → همان منطق
- اسکرول **رو به بالا** شمارنده را صفر می‌کند و دکمه را باز **نمی‌کند**
- صفحه‌ای که **اصلاً اسکرول ندارد** (کوتاه‌تر از viewport): هر اسکرول رو به پایین دکمه را باز می‌کند

### قانون ۳ — پشتیبانی اجباری از iframeهای هم‌دامنه
**تلهٔ گران‌بها:** بعضی اپ‌ها (مثل `gold9/`) صفحهٔ بیرونی‌شان **اسکرول ندارد**؛ همهٔ اسکرول داخل `iframe` رخ می‌دهد و رویداد `wheel` به پنجرهٔ والد **نمی‌رسد**. بدون هوک، دکمه هرگز بیرون نمی‌آید.

**الزام:** `refresh-button.js` باید تابع `bindFrames()` داشته باشد که:
1. یک هوک کوچک داخل هر `iframe` **هم‌دامنه** تزریق می‌کند (`window.__emrRbHook` به‌عنوان نگهبان تک‌بار).
2. هوک همان منطق «۲ اسکرول اضافه در کف» را اجرا می‌کند.
3. با `parent.postMessage({__emrRb:1}, '*')` به والد خبر می‌دهد.
4. والد با `message` listener دکمه را باز می‌کند.
5. تزریق در سه زمان + یک `setInterval` هر ۴ ثانیه انجام می‌شود (چون تب‌ها با `display` عوض می‌شوند و iframe تازه لود می‌شود).
6. iframeهای **cross-origin** بی‌صدا رد می‌شوند (`try/catch`).

### قانون ۴ — غیرفعال داخل iframe
`refresh-button.js` در خط اول باید `if (window.top !== window.self) return;` داشته باشد تا داخل iframeهای دیگر اپ‌ها دکمهٔ **تکراری** ساخته نشود.

### قانون ۵ — جریان دو مرحله‌ای (ضد کلیک اتفاقی)
1. کلیک اول → `⚠️ مطمئنی؟ دوباره بزن` (۳٫۵ ثانیه مهلت، بعد خودکار لغو)
2. کلیک دوم → پاک‌سازی `caches` + `unregister` سرویس‌ورکر + `location.replace` با پارامتر `_r=<timestamp>`
3. اگر `navigator.onLine === false` → پیام `📡 اینترنت قطع است` و **هیچ کشی پاک نمی‌شود** (تا کاربر صفحه سفید نبیند)

### قانون ۶ — 🚨 داده‌ها هرگز دست نمی‌خورند
فقط `caches` و `ServiceWorkerRegistration` پاک می‌شوند. **`localStorage`، `IndexedDB`، کوکی و `cloud-sync` هیچ تغییری نمی‌کنند.**
این قانون **مطلق** است: هر تغییری که دادهٔ کاربر را تهدید کند، رد می‌شود.

### قانون ۷ — نمایش نسخهٔ کش
متن دکمه باید شمارهٔ نسخهٔ کش را نشان دهد: `🔄 به‌روزرسانی · v90`
نسخه از `CACHE_NAME` در `sw.js` خوانده می‌شود (`fetch(SW_URL, {cache:'no-store'})`). پس **هر بامپ `CACHE_NAME` خودکار در دکمه دیده می‌شود**.

### قانون ۸ — بازرس خودکار (اجرای قانون، نه فقط توصیه)
یک اسکریپت بازرس در `scripts/check-refresh-button.py` هست که **همهٔ** صفحات HTML را می‌گردد و اگر صفحه‌ای دکمه نداشته باشد یا دو بار داشته باشد، با کد خروجی **۱** شکست می‌خورد:

```bash
python3 scripts/check-refresh-button.py
# ✅ همهٔ صفحات دقیقاً یک دکمهٔ به‌روزرسانی دارند.
# یا
# ❌ بدون دکمه: __newapp/index.html
# 1 صفحه قانون اساسی را نقض می‌کند.   (exit=1)
```

**قانون:** هر اپ جدید **پیش از کامیت** باید این اسکریپت را پاس کند. پوشه‌های مستثنی (`vendor`, `node_modules`, `fund-automation-android`, `restricted`) در خود اسکریپت تعریف شده‌اند.

**بازرس دوم — رفتار واقعی در مرورگر** (`scripts/verify-refresh-behavior.js`):
```bash
node scripts/verify-refresh-behavior.js http://127.0.0.1:12099
# ✅ index.html  (top=710)
# ✅ monitor/index.html  (top=710)
# ✅ gold9/index.html  (top=710)
# ✅ رفتار دکمه در همهٔ صفحات مطابق قانون است.
```
این بازرس سه چیز را می‌سنجد: **پیش‌فرض پنهان بودن**، **باز شدن فقط با ۲ اسکرول اضافه در کف**، و **ثابت ماندن هنگام اسکرول**. اگر صفحه‌ای این‌ها را نقض کند، با کد خروجی **۱** شکست می‌خورد. `puppeteer-core` لازم دارد.

### قانون ۸.۱ — چک‌لیست دستی تکمیلی
```bash
# ۱) دقیقاً یک تگ در هر صفحه
grep -c "refresh-button.js" <page>        # باید 1 باشد

# ۲) هیچ وابستگی خارجی برای رندر نباشد
grep -rnE '<(link|script)[^>]*(href|src)="https?://(cdnjs|fonts\.googleapis|fonts\.gstatic|unpkg|jsdelivr)' --include=*.html .

# ۳) بامپ نسخهٔ کش
grep -n "CACHE_NAME" sw.js                # v90 → v91 → ...

# ۴) آینهٔ اندروید همگام شود
cp refresh-button.js fund-automation-android/app/src/main/assets/webapp/refresh-button.js
```

**تست Puppeteer الزامی:**
```js
// دکمه باید پیش‌فرض پنهان باشد
btn.getBoundingClientRect().top >= window.innerHeight   // true
// بعد از ۲ اسکرول اضافه در کف باید باز شود
root.classList.contains('open')                          // true
// با اسکرول به بالا نباید جابه‌جا شود
beforeTop === afterTop                                   // true
```

### قانون ۹ — دام `sw.js`
هر بار `refresh-button.js` تغییر کرد، `CACHE_NAME` در `sw.js` **باید** بامپ شود. وگرنه کاربر نسخهٔ کهنهٔ دکمه را از کش می‌گیرد و فکر می‌کند تغییرات اعمال نشده.

---

---

## ⚡ قانون کارایی اسکرول (Scroll Performance Rule)

### علائم
«گیر ریز» هنگام اسکرول که بعد از چند ثانیه خودش رفع می‌شود (۲ تا ۱۷ ثانیه).

### چهار مقصر واقعی که در دیدبان و ردپای من پیدا و رفع شدند

| # | مقصر | چرا کند است | درمان |
|---|---|---|---|
| ۱ | **`setInterval(renderMonitor, 30000)`** | `renderMonitor()` کل `innerHTML` را پاک و بازسازی می‌کند: **۲۲۲ms روی CPU ۶ برابر کندتر**. اگر وسط اسکرول بیفتد، گیر محسوس می‌دهد | فقط وقتی `visibilityState === 'visible'` و فقط اگر **امضای داده** عوض شده باشد |
| ۲ | **انیمیشن بی‌نهایت روی `box-shadow`** (`pulseGlowGold`) | `box-shadow` در هر فریم paint می‌شود؛ همراه با `backdrop-filter` فاجعه است. **۵۸۳ms → ۹۲ms** | `box-shadow` را روی شبه‌عنصر `::after` ببر و فقط `opacity` را انیمیت کن (فقط کامپوزیتور) |
| ۳ | **`backdrop-filter` روی پس‌زمینهٔ کدر** | کارت `#000` کدر بود، پس بلور هیچ چیزی بلور نمی‌کرد؛ فقط هزینهٔ ترکیب‌بندی داشت | حذف `backdrop-filter` از کارت‌هایی که پس‌زمینهٔ کدر دارند |
| ۴ | **`animation` روی ظرف بسیار بلند** (`fadeIn` با `transform` روی المان ۲۳۰۰px) | `transform` کل ظرف را به یک لایهٔ ترکیب‌بندی دائمی تبدیل می‌کند | فقط `opacity` را انیمیت کن، `transform` را حذف کن |

### ⚠️ `background-attachment: fixed` ممنوع
در `usage/index.html` وجود داشت و هر فریم کل ویوپورت را دوباره رنگ می‌زد.
**درمان:** گرادیان پایه روی `body` و هاله‌های رنگی روی `body::before` با `position: fixed`.

### 🧪 روش تشخیص (ترتیب کار)
1. **اول اندازه بگیر، حدس نزن.** با Puppeteer + `Performance.getMetrics()` مقدار `TaskDuration` را قبل/بعد از یک اسکرول کامل بگیر.
2. **CPU را ۶ برابر کند کن** (`Emulation.setCPUThrottlingRate {rate:6}`) — چون گوشی واقعی از headless کندتر است و بدون throttle همه‌چیز «سالم» به‌نظر می‌رسد.
3. **مقصر را با حذف تکی پیدا کن** (`addStyleTag` با `!important`) — هر ویژگی را جدا خاموش کن و دوباره اندازه بگیر.
4. **انیمیشن‌های در حال اجرا را ببین:** `document.getAnimations().filter(a => a.playState === 'running')`.
5. **میانهٔ ۵ تا ۷ اجرا** را بگیر، نه یک اجرا (نویز زیاد است).

### ✅ قواعد اجباری برای هر اپ جدید
- هیچ `setInterval` که DOM را کامل بازسازی می‌کند، بدون گارد `visibilityState` نباشد.
- هیچ انیمیشن بی‌نهایت روی `box-shadow`، `width`، `height`، `top`، `left` نباشد — فقط `opacity` و `transform`.
- هیچ `backdrop-filter` روی عنصری که پس‌زمینهٔ آن کدر است نباشد.
- هیچ `animation` روی ظرف‌های بلند (بیش از ۱۰۰۰px) نباشد؛ یا فقط `opacity`.
- `background-attachment: fixed` ممنوع؛ از `body::before { position: fixed }` استفاده کن.
- هر انیمیشن باید `@media (prefers-reduced-motion: reduce)` داشته باشد.

---

## 📱 اپ اندروید بومی «نمایشگر کد» (Native Android App)

### مشخصات فنی
- **پکیج (applicationId):** `ir.omarat.codeviewer` — عمداً از `com.emarat.*` جدا شد تا با هیچ اپ دیگری تداخل نکند.
- **نام نمایشی:** «نمایشگر کد» (بدون کلمات حساس).
- **نسخه:** 1.1.0 (versionCode 2).
- **آیکون:** دقیقاً از `html-viewer/icon-512.png` ساخته می‌شود (adaptive + همه چگالی‌ها).

### 🔐 قاعده طلایی: جداسازی کامل شناسه‌های ذخیره‌سازی
هر اپ اندرویدی جدید **باید** شناسه‌های ذخیره‌سازی یکتا داشته باشد تا در کنار سایر اپ‌ها بدون تداخل نصب شود:

| مورد | مقدار (نمایشگر کد) | مقدار (اپ دیگر: سپر دانلود) |
|---|---|---|
| applicationId | `ir.omarat.codeviewer` | `com.emarat.downloadshield` |
| SharedPreferences | `omarat_code_viewer_prefs` | `restricted_bot_prefs` |
| دیتابیس SQLite | `omarat_code_viewer.db` | — |
| پوشه دانلود | `Downloads/CodeViewer/` | — |

**نکته:** اندروید هر اپ را در sandbox جدا نگه می‌دارد، ولی برای اطمینان مضاعف:
1. applicationId نباید زیرمجموعه‌ی اپ دیگری باشد.
2. نام دیتابیس و SharedPreferences باید پیشوند اختصاصی داشته باشد.
3. خروجی دانلود باید در **زیرپوشه‌ی اختصاصی** ذخیره شود تا فایل‌ها بازنویسی نشوند.

### 🎨 ساخت آیکون از وب‌اپ
آیکون اندروید باید **عیناً** از `html-viewer/icon-512.png` تولید شود:
- همه چگالی‌ها: mdpi(48) hdpi(72) xhdpi(96) xxhdpi(144) xxxhdpi(192)
- Adaptive icon (اندروید ۸+): `mipmap-anydpi-v26/ic_launcher.xml` + `ic_launcher_foreground.png` با حاشیه امن (~۶۲٪)
- اعتبارسنجی: مقایسه‌ی aHash آیکون اپ با آیکون وب‌اپ باید **۱۰۰٪** باشد.

### 🏗️ بیلد
```bash
export JAVA_HOME=/opt/tools/jdk17
export ANDROID_HOME=/opt/tools/android-sdk
export PATH=/opt/tools/gradle/bin:$JAVA_HOME/bin:$PATH
gradle assembleRelease assembleDebug --no-daemon
```
خروجی: `app/build/outputs/apk/{release,debug}/`

### 🛡️ اپ اندروید «سپر دانلود» (restricted/android)
- **applicationId:** `com.emarat.downloadshield` | **SharedPreferences:** `restricted_bot_prefs` | minSdk 24 / targetSdk 34.
- WebView داخلی `file:///android_asset/restricted/index.html` را لود می‌کند؛ assets باید همگام بمانند.
- **دام بزرگ (درس گران‌بها):** الگوی `*.png` در `.gitignore` آیکون‌های `mipmap-*` را نادیده می‌گرفت؛ در نتیجه هیچ clone‌ای آیکون نداشت و بیلد با خطای `AAPT: resource mipmap/ic_launcher not found` می‌شکست. **راه‌حل:** استثنای صریح در `.gitignore`:
  ```
  !restricted/android/app/src/main/res/mipmap-*/ic_launcher*.png
  ```
  پس از هر تغییر در `.gitignore`، با `git check-ignore -v <path>` تأیید کنید که فایل‌های حیاتی ردیابی می‌شوند.
- آیکون‌ها از `restricted/icon-512.png` ساخته می‌شوند (۵ چگالی + `_round`). اگر پوشه نبود:
  `python3 -c` با Pillow و `Image.LANCZOS` (نمونه در `.github/workflows/build_android_apk.yml`).
- امضا: `keystore.properties` (فیلترشده در git) با کلیدهای `storeFile/storePassword/keyAlias/keyPassword`. اگر فایل نباشد، بیلد release بدون امضا انجام می‌شود.
- `app/proguard-rules.pro` باید وجود داشته باشد (حتی خالی) چون `build.gradle` به آن ارجاع می‌دهد.
- بیلد خودکار: `.github/workflows/build_android_apk.yml` (workflow_dispatch + آپلود artifact + ارسال اختیاری به تلگرام).

#### 🐛 باگ «دکمه چسباندن اعلان فقط یک بار کار می‌کند» — علت و درمان
سه علت هم‌زمان داشت و هر سه باید رفع شوند:
1. **`onNewIntent` پیاده‌سازی نشده بود.** اکتیویتی `TransparentPasteActivity` با `noHistory` و `CLEAR_TOP` باز می‌شد؛ اینتنت دوم به `onNewIntent` تحویل داده می‌شد و چون آن متد وجود نداشت، اینتنت **دور ریخته می‌شد**. باید `onNewIntent` را override و منطق را به متد مشترک (`tryPaste`) منتقل کرد.
2. **خواندن کلیپ‌بورد پیش از گرفتن فوکوس (اندروید ۱۰+).** خواندن در `onCreate` خالی برمی‌گردد. باید در `onWindowFocusChanged` و با چند تلاش مجدد (مثلاً ۶ بار × ۲۵۰ms) خوانده شود.
3. **`PendingIntent` بدون `SINGLE_TOP`.** باید اکشن اختصاصی (`ACTION_PASTE`) + `FLAG_ACTIVITY_SINGLE_TOP` داشته باشد تا همیشه به نمونه زندهٔ اکتیویتی برسد؛ و `launchMode="singleTop"` در مانیفست.

**درس کلی:** هر اکتیویتی شفاف/موقتی که از اعلان باز می‌شود، **باید** `onNewIntent` داشته باشد؛ وگرنه فقط بار اول کار می‌کند.

### 🎬 زیرنویس‌سازی ویدیو (فارسی)
ابزار: `yt-dlp` (دانلود) + `ffmpeg` (صدا/burn-in) + `faster-whisper` (تشخیص گفتار) + فونت **وزیرمتن**.
- ffmpeg باید با `libass + libfribidi + libharfbuzz` کامپایل شده باشد تا فارسی درست شکل بگیرد.
- برای burn-in: `ffmpeg -i in.mp4 -vf "ass=sub.ass:fontsdir=fontsonly" -c:v libx264 ...`
- اعتبارسنجی رندر فارسی با OCR (`tesseract -l fas`).

### ☁️ سرور اختصاصی سپر دانلود (restricted/bot)
اپ «سپر دانلود» به یک سرور FastAPI نیاز دارد که کلاینت تلگرام (Pyrogram) را ۲۴ ساعته زنده نگه دارد.
- کد: `restricted/bot/server.py` (FastAPI + CORSMiddleware)، `Dockerfile` روی پورت 8080.
- میزبانی: Railway (پلن trial با ۵ دلار اعتبار یک‌باره — تمدید ماهانه ندارد). مصرف واقعی ~۱ دلار/ماه.
- متغیرهای محیطی لازم: `AUTH`, `API_ID`, `API_HASH`, `BOT_TOKEN`, `OWNER_ID`, `SERVER_TOKEN`, `SESSION`, `PORT=8080`.
- احراز هویت: هدر `X-Auth-Token` باید برابر `SERVER_TOKEN` باشد.
- **CORS الزامی است:** بدون `CORSMiddleware` مرورگر درخواست‌ها را بلاک می‌کند و پیام «عدم اتصال به سرور» نمایش داده می‌شود (curl کار می‌کند ولی مرورگر نه).
- در فرانت‌اند، آدرس سرور در `DEFAULT_SRV_URL` داخل `restricted/index.html` و توکن در `localStorage` با کلید `restricted_bot_srvToken` نگه‌داری می‌شود.
- **محدودیت تلگرام:** دو نمونه سرور همزمان با یک `SESSION` باعث خطای `AUTH_KEY_DUPLICATED` می‌شود؛ قبل از راه‌اندازی سرور جدید، قدیمی را خاموش کنید.
- تعویض میزبان: فقط پروژه Railway جدید + همان متغیرها + به‌روزرسانی `DEFAULT_SRV_URL` کافی است.

#### 🎬 باگ «فقط عکس اول + ویدیوی صفر ثانیه» — علت و درمان
سه باگ هم‌زمان باعث می‌شدند لینک‌هایی مثل `luticlip.com` به‌جای ویدیو، پوستر بفرستند:
1. **`curl` در ایمیج داکر نصب نبود.** `Dockerfile` فقط `git ffmpeg gcc python3-dev` داشت؛ پس هر مسیر پشتیبان دانلود با `[Errno 2] No such file or directory: 'curl'` می‌مُرد. **درمان:** `curl` به `apt-get install` اضافه شد.
2. **بعضی CDNها (مثل `luti2425.takcdn.com`) بدون هدر `Range` اتصال را `Connection reset` می‌کنند.** **درمان:** `download_url_robust()` اول بدون Range، بعد با `Range: bytes=0-` و در نهایت با `curl --range` تلاش می‌کند.
3. **هر فایلی با پسوند شبیه ویدیو کورکورانه با `send_video` ارسال می‌شد؛** پس پوستر (og:image) که با اسم `webpage_video.mp4` ذخیره شده بود، به‌عنوان ویدیوی ۰ ثانیه به تلگرام می‌رفت. **درمان:** `sniff_media_kind()` نوع واقعی فایل را از **magic bytes** تشخیص می‌دهد و گارد پایانی قبل از ارسال، HTML/خالی/پوستر را رد می‌کند و پسوند را با محتوای واقعی هم‌راستا می‌کند.

- توابع کلیدی در `restricted/bot/download_single.py`: `sniff_media_kind()`, `is_usable_media()`, `download_url_robust()`, `download_hls_with_ffmpeg()`.
- **ترتیب لایه‌ها مهم است:** استخراج‌گر سامسونگ (`Layer 2.9`) باید **قبل از** لایهٔ عمومی اجرا شود، وگرنه پوستر دانلود شده و نوبت به فایل واقعی نمی‌رسد.
- **Samsung Quick Share:** لینک فایل واقعی داخل `sharedatacontents = JSON.parse('[...]')` در صفحه است (فیلد `original`). برای همهٔ سایت‌های ناشناس، پرامپت Gemini هم اصلاح شد تا اولویت را روی ویدیو بگذارد، نه پوستر.
- **HLS:** اگر لینک `.m3u8` بود یا محتوای دانلودشده پلی‌لیست بود، با `ffmpeg` به mp4 رمکس می‌شود (ffmpeg از قبل در ایمیج هست).
- **مهم برای دیپلوی:** این کد روی **Railway** اجرا می‌شود، نه GitHub Pages. پس بعد از هر تغییر، سرویس Railway باید مجدداً بیلد/دیپلوی شود تا فیکس به کاربر برسد.

### 🤖 استاد هوشمند اپ ورزشی (gym/index.html)
- فراخوانی AI در `callGeminiAiCoach()` انجام می‌شود؛ کلید از `getGeminiTokenForWorkout()` می‌آید (اول `localStorage.custom_gemini_api_key`، وگرنه کلید پیش‌فرض تکه‌تکه Base64).
- **مدل‌ها بازنشسته می‌شوند:** `gemini-flash-latest` و `gemini-2.5-flash` دیگر کار نمی‌کنند (503/NOT_FOUND). زنجیرهٔ فعلی: `AI_MODEL_CHAIN = ["gemini-3.1-flash-lite", "gemini-3.5-flash", "gemini-flash-latest"]`. برای یافتن مدل‌های زنده: `GET https://generativelanguage.googleapis.com/v1beta/models?key=...`.
- استراتژی «مسابقه» با برندهٔ واحد: همهٔ مسیرها (هر مدل × پروکسی/مستقیم) هم‌زمان فرستاده می‌شوند، اما فقط **اولین** مسیری که واقعاً متن تولید کند برنده می‌شود و بقیه فوراً `abort` می‌شوند. (نسخهٔ قبلی از `Promise.any` استفاده می‌کرد و با اولین تکه برمی‌گشت → پاسخ ناقص ذخیره می‌شد؛ ضمناً چون همهٔ مسیرها `onDelta` را صدا می‌زدند، متن تکراری رندر می‌شد.)
- **استریم زنده (SSE):** درخواست با `:streamGenerateContent?alt=sse` فرستاده می‌شود و متن کلمه‌به‌کلمه با `aiRenderRich()` رندر می‌شود تا کاربر لحظهٔ تایپ استاد را ببیند. پارسر SSE با بافر + شمارش آکولاد، آبجکت‌های JSON را از تکه‌های نصفه‌بین‌دو‌chunk جدا می‌کند.
- مهلت `AI_TIMEOUT_MS = 30 * 60 * 1000` (۳۰ دقیقه). تایمر تا **پایان کامل خواندن بدنه** زنده می‌ماند (قبلاً بلافاصله بعد از رسیدن هدرها `clearTimeout` می‌شد و اگر بدنه قفل می‌کرد، اسپینر تا بی‌نهایت می‌چرخید). حلقهٔ خواندن با سیگنال `abort` مسابقه داده می‌شود تا مهلت/لغو همیشه آن را بشکند.
- **دکمهٔ توقف:** `stopAiGeneration()` → `aiAbortActiveCoach()`؛ همهٔ کنترلرهای موازی را `abort` می‌کند و متن جزئیِ تا همان لحظه را نگه می‌دارد. در حین تولید، دکمهٔ ارسال (`⚡`) پنهان و دکمهٔ توقف (`⏹`) نمایان می‌شود (`aiSetGenerating`). بستن مودال هم استریم را آزاد می‌کند.
- آخرین خطا در `localStorage.workout_ai_last_diagnostic` ذخیره می‌شود (برای عیب‌یابی روی گوشی کاربر).
- **مهم — کدام سرویس‌ورکر فعال است:** پورتال (`/sw.js`) همهٔ سرویس‌ورکرهای زیرپوشه‌ها را `unregister` می‌کند، پس `gym/sw.js` **بی‌اثر** است. برای رسیدن تغییرات به کاربر، فقط `CACHE_NAME` در `sw.js` ریشه را بالا ببرید (الان `emarat-portal-v62`).
- فرانت‌اند با استراتژی Stale-While-Revalidate کش می‌شود؛ بعد از تغییر، کاربر یک‌بار رفرش کند.

### ⏳ قفل استراحت ۴۸ ساعتهٔ اپ ورزشی (gym/index.html)
- **قاعدهٔ کاربر (تغییر نکن):** ۴۸ ساعت از **۱۲ شبِ بعد از ثبت تمرین** شمرده می‌شود، نه از لحظهٔ ثبت. `getRestEndTime()` = `restStartTime` (۱۲ شبِ روز بعد) `+ 48h`. یعنی تمرین ساعت ۰۶:۳۰ تا ۰۰:۰۰ روز سوم قفل است (۶۵.۵ ساعت) — این خواستهٔ صریح کاربر است.
- `getRecordTime()` زمان ثبت را می‌دهد: `record.finishedAt` و برای رکوردهای قدیمی `record.id`.
- **باگی که نباید برگردد:** نسخهٔ قدیمی بین ثبت و ۱۲ شب یک عدد **یخ‌زدهٔ `48:00:00`** نشان می‌داد که به‌نظر «گیر کردن روی ۴۸ ساعت» می‌آمد. حالا همیشه `restEndTime - now` واقعی نمایش داده می‌شود.
- `checkRestStatus()` پیش‌نویس کهنه را دور می‌ریزد: اگر `draft.savedAt <` زمان ثبت آخرین تمرین، بازماندهٔ همان جلسه است و نباید جلوی `applyProgression()` را بگیرد.
- باز شدن قفل بدون رفرش: `visibilitychange` + `refreshRestStateIfExpired()` هر ۳۰ ثانیه (`window.restWatchdog`).
- دو نشانهٔ بصری برای رفع ابهام «ثبت شد یا نه»: خط سبز «✅ تمرین … ثبت شد» داخل پنل استراحت، و بنر سبز `#restDoneBanner` («استراحت تمام شد») بعد از باز شدن.
- **پیش‌نویس کهنه (باگ مهم):** `loadDraft()` بدون بررسی تازگی، پیش‌نویسِ جلسهٔ قبل را روی فرم جلسهٔ تازه می‌نشاند (تیک نرمش/حرکت‌ها از قبل سبز، در حالی که بنر می‌گفت «فرم تازه باز شده»). حالا `loadDraft()` اگر `savedAt <=` زمان ثبت آخرین تمرین بود، پیش‌نویس را دور می‌ریزد. `loadDraft()` در `window.onload` **قبل از** `checkRestStatus()` صدا زده می‌شود، پس این بررسی باید داخل خودِ `loadDraft()` باشد، نه در `checkRestStatus()`.
- برچسب آبی `#draftResumeBadge` («📝 ادامهٔ جلسهٔ ذخیره‌شده») فقط وقتی نشان داده می‌شود که پیش‌نویسِ **تازه** با تیک واقعی بازیابی شود (`hasDraftProgress()`).
- اگر کاربر خواست ۴۸ ساعت از لحظهٔ ثبت باشد: فقط `restStartTime = startTime` در `getRestEndTime()` (نسخهٔ v187 این‌طور بود و کاربر رد کرد).

### 🎨 قالب‌بندی پاسخ استاد + ارسال به تلگرام (gym/index.html)
- **موتور رندر داخلی:** `aiRenderMarkdown()` → HTML. پشتیبانی: تیتر `##`، پررنگ `**`، مورب `*`، زیرخط `__`، هایلایت `==`، رنگ `{red:متن}` (پالت `AI_SAFE_COLORS`)، لیست `-`/`1.`، جعبهٔ نکته `>`، جدول `| ... |`. بدون کتابخانه خارجی (آفلاین). همهٔ ورودی‌ها با `aiEscapeHtml()` امن می‌شوند.
- **رندر:** `aiRenderRich(container, text)` و `aiBuildAnswerBlock(text, {telegram})` که متن + دکمه‌های «📋 کپی با قالب» و «📤 ارسال به تلگرام» را می‌سازد. `renderAiAnalysis()` و `renderAiChat()` از همین استفاده می‌کنند.
- **پرامپت استاد:** ابزارهای قالب‌بندی **اختیاری** معرفی شده‌اند («هر وقت لازم دیدی استفاده کن»)، نه اجباری.
- **تلگرام:** `aiToTelegramHtml()` خروجی را به HTML مجاز تلگرام تبدیل می‌کند (جدول → `<pre>`، رنگ/هایلایت حذف). `aiSplitForTelegram()` پیام بلند را زیر ۴۰۹۶ کاراکتر می‌شکند. در صورت خطای HTML، بدون قالب (`plain`) دوباره می‌فرستد.
- **تنظیمات:** توکن و Chat ID فقط در `localStorage` کاربر با کلیدهای `ai_tg_bot_token` و `ai_tg_chat_id` (بدون hardcode). پنل با دکمهٔ ⚙️ در هدر مودال استاد: `openAiSettingsModal()`, `saveAiSettings()`, `clearAiSettings()`, `aiTestTelegramConnection()`.
- **نکته:** `innerText` در jsdom پشتیبانی نمی‌شود؛ از `aiElementText()` (innerText با fallback به textContent) استفاده کنید.

### 🎛️ کنترل اجزای محاسبه در صفحه «مجموع کل» (profit-calculator/total.html)
- دکمهٔ «📊 مشاهده مجموع کل در صفحه مجزا» در `calc2.html` فایل `total.html` را باز می‌کند (فقط وقتی ≥۲ تب علامت‌خورده وجود دارد).
- تابع محاسبه: `runCompoundingCalculation(data, targetYears, options)` — آرگومان سوم (`options`) فیلترهای کنترل کاربر است:
  - `includeInitial`, `includeMonthly`, `includeAnnualIncrease`, `includeBimonthly`, `includeProfit`, `manualDailyRate`.
- **نرخ دستی** همیشه «میانگین سود روزانه به درصد» است و با `×365` به نرخ سالانه تبدیل می‌شود (منطبق بر `calc2.html`).
- **نرخ سراسری** (`#global-daily-rate`) پیش‌فرض همهٔ صندوق‌هاست؛ اگر کادر نرخ همان صندوق (`.fund-rate-input[data-tab-id]`) پُر باشد، همان غالب می‌شود.
- تیک «احتساب سود» با صفر کردن نرخ پیاده می‌شود → خروجی می‌شود «اصل پول + واریزی‌ها بدون رشد».
- **مهم:** این کنترلها فقط شبیه‌سازِ محلی هستند؛ **هیچ‌چیز در `localStorage` ذخیره نمی‌شود** و **هیچ اثری روی دادهٔ تب‌های صندوق (`calculatorTab_*`) ندارند**. تنها کلید ذخیره‌شده `totalSumYears` است.
- رندر مجدد کارت‌ها مقادیر نرخ دستی را از `manualRateCache` بازیابی و فوکوس/مکان‌نما را حفظ می‌کند (`focusTabId`)؛ ورودی نرخ با debounce (۴۰۰ms) و نرخ سراسری با ۲۵۰ms محاسبه می‌شود.
- `total.html` باید در `ASSETS` فایل `sw.js` ریشه باشد و `CACHE_NAME` بامپ شود (الان `emarat-portal-v72`).
- باکس کنترل (`#control-toggle-btn` / `#control-content`) به‌صورت آکاردئون و **پیش‌فرض بسته** است (فقط تیتر + فلش ▼) تا صفحه خلوت بماند.

### 🗑️ تأیید دو مرحله‌ای حذف تب (profit-calculator/calc2.html)
- دکمهٔ ضربدر تب (`.close-tab`) دیگر فوراً `closeTab()` را صدا نمی‌زند؛ ابتدا `requestDeleteTabConfirmation(tabId, onConfirmed)` اجرا می‌شود.
- مودال سفارشی `#confirmDeleteModal` دو مرحله دارد: مرحلهٔ ۱ «ادامه»، مرحلهٔ ۲ «🗑️ بله، پاک کن» (دکمهٔ قرمز `.confirm-danger-btn`).
- انصراف، کلید `Escape` و کلیک روی پس‌زمینه (`onBackdrop`) مودال را می‌بندند؛ listenerها در `cleanup()` حذف می‌شوند تا نشتی نداشته باشیم.
- نشانگر مرحله با دو نقطه (`.confirm-dot`) و نمایش نام دلخواه تب (`tabCustomName_*`) در متن پیام.
- اگر تب تنها تب موجود باشد، همان `alert` قبلی نمایش داده می‌شود و مودال باز نمی‌شود.
- مودال با `display:flex` و `align-items/justify-content:center` **وسط صفحه** باز می‌شود (نه بالا)؛ `max-height:85vh` + `overflow-y:auto` برای صفحه‌های کوچک.

### 🌾 اپ «ثبت درصد ۹» — سهم غبهار (gold9/)
- **پوشه:** `gold9/` (کلون از `gold8`) | **نام آیکون/PWA:** «ثبت درصد 9» (لاتین، هم‌راستا با gold4..gold8) | **عنوان داخل اپ:** «سهم غبهار» + زیرعنوان «کشت وصنعت بهاران گلبهار خراسان».
- **تفکیک مهم:** `manifest.name/short_name` و `<title>` = «ثبت درصد 9»، ولی `brand-title` داخل صفحه = «سهم غبهار». `apple-mobile-web-app-title` هم «ثبت درصد 9» است (نام هوم‌اسکرین iOS).
- **پالت:** زیتونی–گندمی (`#5b7c2d`, `#a3b544`, `#d4af37`؛ پس‌زمینه `#1b2410`، کارت `#24301a`).
- **پیشوند کلیدهای ذخیره‌سازی: `baharan_`** — `baharan_percents` (شیء یکپارچه: `{percents, trash, goal, notes, periodTarget, achievedPeriods, highlightedStates}`)، `baharan_history`، `baharan_peakNumber`، `baharan_baseNumber`، `baharan_prices_v1`.
- **پس‌زمینه:** `gold9/baharan_bg.webp` + فالبک `baharan_bg.jpg` با `background-size: cover` (هنوز جای تصویر کاربر، قابل تعویض).
- **آیکون:** آسمان آبی + خورشید طلایی + چمن سبز (بدون متن).
- **اتصالات اکوسیستم (همه انجام شد):**
  - پورتال `index.html` → `DEFAULT_APPS` با `{ id: 'gold9', title: 'ثبت درصد 9' }` + `path.includes('/gold9/')` در لیست مسیرهای مجاز iframe.
  - `sw.js` → `CACHE_NAME` = `emarat-portal-v84` + ۱۴ فایل gold9 در `ASSETS`.
  - `monitor/index.html` → `MONITOR_HISTORY_KEYS[9] = "baharan_history"`، `peakKeys[9] = "baharan_peakNumber"`، `getAppPercentData()` id 9، و همهٔ حلقه‌های `appId <= 9`؛ کلیدهای بکاپ/یادداشت: `['baharan_percents','baharan_notes']`.
  - `profit-calculator/calc2.html` و `total.html` → گزینهٔ `baharan_percents` در منبع دیدبان.
  - `monthly-deposit/index.html` → `APP_PERCENT_LABELS[9]` + نام صندوق + حلقه‌های `appId <= 9`.
- **⚠️ نکتهٔ `getAppPercentData`:** برای اپ‌های شیء‌محور (gold5..gold9) داده از `parsed.percents` خوانده می‌شود، نه از ریشه. اگر آرایهٔ خام در ریشه ذخیره شود، فهرست خالی می‌ماند.
- **بعد از تغییر:** `CACHE_NAME` در `sw.js` بامپ شود (الان `emarat-portal-v85`).

### 📦 ارسال فایل بزرگ (تا ۲GB) به تلگرام بدون سشن کاربر — ترفند کلیدی
- **مشکل ۱:** `sendDocument` روی HTTP API بات (`api.telegram.org`) سقفش **۵۰ مگابایت** است.
- **مشکل ۲:** سشن کاربر ممکن است جای دیگر فعال باشد → خطای `AUTH_KEY_DUPLICATED` (همان چیزی که سرور Railway سپر دانلود باعثش می‌شود؛ چون `main.py` سرور، `userbot` را با همان `SESSION` بالا می‌آورد).
- **راه‌حل:** بات را با **Pyrogram + MTProto** وصل کن (`bot_token=...`)؛ سقف آپلود بات در MTProto می‌شود **۲ گیگابایت** و به سشن کاربر نیازی نیست.
- **🪄 ترفند حیاتی (Peer cache):** قبل از `send_document`، حتماً یک `sendMessage` ساده به همان `chat_id` بزن و ~۳ ثانیه صبر کن. بدون این کار خطای `Peer id invalid: -100...` می‌گیری، چون بات هیچ‌وقت کانال را «ندیده» و `access_hash` آن را ندارد.
  ```python
  requests.get(f"https://api.telegram.org/bot{BOT_TOKEN}/sendMessage",
               params={"chat_id": CHAT, "text": "🔔 شروع ارسال..."}, timeout=15)
  time.sleep(3)
  app.send_document(CHAT, FILE, force_document=True, progress=cb)
  ```
- `app.get_dialogs()` برای بات ممنوع است (`BOT_METHOD_INVALID`).
- **محدودیت‌ها:** آپلود بات ۲GB / دانلود ۴GB. فایل‌های گیت از قبل فشرده‌اند؛ `xz -9e` فقط چند درصد کم می‌کند (۳۵۱MB → ۳۲۴MB).
- **بک‌آپ کامل همه مخزن‌ها:** `git clone --mirror` برای هر مخزن (۳۵ مخزن، ~۳۵۴MB)، سپس `tar` + `xz -9e -T0`.
- **توجه:** توکنی که در `restricted/index.html` و سرور استفاده می‌شود، `SERVER_TOKEN` سرور (هدر `X-Auth-Token`) است، نه توکن Railway. برای خاموش کردن سرویس باید از پنل Railway اقدام شود (توکن API آن جداگانه است).

### 📈 باگ «نمودار سفید و کج» در دیدبان درصدها (monitor/index.html)
سه ریشهٔ هم‌زمان باعث می‌شد نمودار بخش «📜 تاریخچه کامل سودها» دیده نشود:
1. **`!important` روی کانواس:** `canvas.growth-canvas { width: 100% !important; }` عرض اینلاین JS (`canvas.style.width = calcWidth + 'px'`) را بی‌اثر می‌کرد و کانواس بزرگ را در عرض ظرف (~۳۲۸px) له می‌کرد → «کج». **درمان:** `!important` حذف شد؛ عرض/ارتفاع فقط از JS (اینلاین) می‌آید.
2. **سقف سخت ابعاد کانواس:** مرورگر کانواس با عرض > ~۶۵۵۳۵px (یا مساحت خیلی بزرگ) را **بی‌صدا سفید** می‌کند. با فاصلهٔ ۴۵px و dpr=3، فقط ~۵۰۰ روز کافی بود تا نمودار سفید شود. **درمان:** در `renderGrowthChart` سقف `MAX_CANVAS_DIM = 32767` و `MAX_CANVAS_AREA = 16MP` و `dpr = min(devicePixelRatio, 2)` اعمال شد؛ اگر از سقف عرض رد شویم، نقاط با نمونه‌برداری یکنواخت (بازهٔ پویا) فشرده می‌شوند تا کاربر افقی اسکرول کند.
3. **تایم‌استمپ خراب (ثانیه‌ای/صفر):** یک رکورد با `timestamp` ثانیه‌ای یا `0` (از بکاپ/ایمپورت قدیمی) حلقهٔ `calculateDailyHistory` را تا سقف ۳۶۵۰ روز می‌برد → کانواس ۱۶۴ هزار پیکسلی → **۱۰۰٪ سفید**. **درمان:** تابع `normalizeTimestamp()` (ثانیه→میلی‌ثانیه + رد مقادیر خارج از بازهٔ ۲۰۰۰..۲۱۰۰) در `calculateDailyHistory`، `initializeTomanProfitCache` و `getGregorianDayString` استفاده شد.
- **اسکرول:** ظرف `.chart-canvas-wrapper` با `overflow: auto; touch-action: pan-x pan-y; height: 200px` هم اسکرول افقی و هم عمودی می‌دهد (RTL هم پشتیبانی می‌شود).
- **برچسب تاریخ:** حداکثر ~۱۲ برچسب (پویا بر اساس تعداد نقاط) تا تاریخ‌ها روی هم نیفتند.
- **نکته تست:** با Puppeteer/Chromium می‌توان با `canvas.drawImage` روی یک کانواس کوچک و `getImageData`، «سفید بودن» را کمی سنجید؛ `getImageData` مستقیم روی کانواس چند‌ده‌هزار‌پیکسلی ممکن است تایم‌اوت کند.
- **بعد از تغییر:** `CACHE_NAME` در `sw.js` بامپ شود (الان `emarat-portal-v74`).

### 💥 باگ بحرانی «صفر شدن کل تاریخچه سودهای مثبت» (رگرسیون v73)
پس از استقرار v73، **تمام تاریخچهٔ سود مثبت صفر** نمایش داده شد. علت یک رگرسیون در `normalizeTimestamp()` بود:
- **ریشه:** اپ‌های `calc` (مثل `gold/calculator.html`، `gold3`..`gold7`) تایم‌استمپ را با `now.toISOString()` ذخیره می‌کنند (رشتهٔ ISO مثل `"2026-11-16T10:12:19.000Z"`)، ولی اپ‌های `percent` عدد میلی‌ثانیه می‌گذارند. نسخهٔ v73 ابتدا `Number(rawTs)` می‌زد؛ برای رشتهٔ ISO نتیجه `NaN` می‌شد → `normalizeTimestamp` مقدار `null` برمی‌گرداند → **هر رکورد بی‌صدا حذف** و نمودار/سود صفر می‌شد.
- **نکته حیاتی:** داده‌ها **پاک نشده بودند**؛ فقط خواندنشان خراب بود. هیچ‌کدام از این کلیدها (`gold_history`، `percents`، ...) توسط `monitor/index.html` نوشته نمی‌شوند (فقط خوانده می‌شوند)، پس خطر از‌دست‌رفتن دائمی وجود نداشت.
- **درمان:** `normalizeTimestamp()` ابتدا نوع را چک می‌کند: رشتهٔ عددی خالص → عدد؛ در غیر این صورت `Date.parse()` (برای ISO). اعداد فارسی هم با `normalizeToEnglishDigits()` تبدیل می‌شوند. ثانیه‌ای → میلی‌ثانیه و بازهٔ مجاز ۲۰۰۰..۲۱۰۰ حفظ شد.
- **درس کلی:** هر تابع «نرمال‌سازی» که روی دادهٔ چند‌اپلیکیشنی کار می‌کند، باید **همهٔ فرمت‌های واقعی** (ISO string، ms number، sec number، رشتهٔ عددی، ارقام فارسی) را پوشش دهد؛ وگرنه `null` بی‌صدا داده را حذف می‌کند.
- **تست رگرسیون:** با Puppeteer + `file://` می‌توان `gold_history` را با رشتهٔ ISO و `percents` را با عدد میلی‌ثانیه seed کرد و سپس `calculateDailyHistory().length` و `Object.keys(dailyTomanProfitMap).length` را سنجید؛ هر دو باید برابر تعداد روزهای داده باشند.

### 📊 نمودار ستونی روزانه/تجمعی + خط سرمایه واریزی + فیلترها (monitor/index.html)
- **حالت‌ها:** سوییچ `📈 تجمعی` / `📉 روزانه` در هدر مودال (`#chartModeSwitch`, `#chartModeCumBtn`, `#chartModeDayBtn`). پیش‌فرض **تجمعی**. انتخاب در `localStorage.monitor_chart_view_mode` ذخیره می‌شود.
- **معنای داده:** `history[i].value` = مجموع انباشته تا آن روز (تجمعی)؛ `history[i].dailyValue` = سطح خام همان روز. **حالت روزانه = تفاضل سطح روز جاری و روز قبل** (`dailyDelta`)، نه خود سطح. اگر از سطح خام استفاده شود، میله‌های قرمز هرگز ظاهر نمی‌شوند (اشتباه رایجی که یک‌بار رخ داد).
- **حالت 🔁 زرین (سودهای مثبت):** همچنان **نمودار خطی سبز** است و سوییچ حالت پنهان می‌شود (`openLargeChartModal` مقدار `display:none` می‌دهد).
- **خط سرمایه واریزی:** `getCumulativeDepositByDay()` از `fundManagerV10` (`monthlyAmounts` + `payments` + `history` با تایم‌استمپ شمسی) می‌سازد؛ در نبود آن به `monthly_deposit_sync` fallback می‌کند. خط پله‌ای نارنجی روی محور راست (تومان)، برچسب‌ها با `formatCompactToman()`.
- **فیلترها:** سه چیپ `رشد`/`کاهش`/`سرمایه واریزی` (`toggleChartFilter`) که در `localStorage.monitor_chart_filters` ذخیره می‌شوند (پیش‌فرض همه روشن). `chartFilters.growth===false` میله‌های صعودی و `chartFilters.drop===false` میله‌های نزولی را حذف می‌کند؛ `chartFilters.capital===false` خط نارنجی را حذف می‌کند.
- **چیدمان:** نمودار به **کف مودال** چسبیده (`justify-content: flex-end` روی بدنه). فاصله‌ی تاریخ‌ها با `minLabelGap = 86` (large) / `66` (کوچک) تعیین می‌شود تا تاریخ‌ها کامل و خوانا بمانند.
- **تست:** با Puppeteer روی `file://` می‌توان با `canvas.drawImage` روی کانواس کوچک + `getImageData` تعداد پیکسل سبز/قرمز/نارنجی را شمرد؛ با داده‌ی نوسانی قوی (مثلاً مقادیر یک‌درمیان ۵ و ۱) باید هم سبز و هم قرمز ظاهر شود.
- **بعد از تغییر:** `CACHE_NAME` در `sw.js` بامپ شود (الان `emarat-portal-v75`).

### 💰 واریز دوگانه در اپ «واریز ماهیانه» (monthly-deposit/index.html)
- **مدل داده نسخه ۳:** `payments[fi][mi]` دیگر بولین نیست؛ **تعداد واریزهای تیک‌خورده** (۰..N) است. آرایه‌ی جدید `depositCounts[fi]` = تعداد واریز در ماه برای هر صندوق (پیش‌فرض **۱**، حداکثر ۶).
- **سازگاری عقب‌رو:** `normalizePayments()` مقادیر قدیمی (`true/1`) را به عدد تبدیل می‌کند و `normalizeDepositCounts()` آرایه‌ی غایب را با پیش‌فرض ۱ می‌سازد؛ پس بکاپ‌های `version:2` بدون تغییر داده لود می‌شوند. کلید ذخیره‌سازی همان `fundManagerV10` است (نسخه‌ی داخلی `version:3`).
- **UI:** ستون `.deposit-col` شامل **دایره‌ی بزرگ بالا** (واریز اول، `slotIndex=0`) و در صورت `depositCounts[fi]>=2` **دایره‌ی کوچک پایین** (واریز دوم، `slotIndex=1`) که با `.deposit-link` به هم وصل‌اند. هر دایره‌ی تیک‌خورده `.done` (سبز + ✔) می‌شود.
- **منطق تیک:** `toggleDeposit(fi, mi, slotIndex)` — اگر روی خانه‌ی خالی بزنی، همه‌ی خانه‌های قبل هم پر می‌شوند (خانه‌های قبل تایم‌استمپ می‌گیرند)؛ اگر روی خانه‌ی تیک‌خورده بزنی، از همان خانه به بعد پاک می‌شود (`hist.length` هم کوتاه می‌شود).
- **جمع:** `getFundMonthCount()` تعداد واقعی را برمی‌گرداند و جمع ماه/کل = `مبلغ واحد × تعداد` (`computeTotalDeposits`/`getMonthTotal`). سینک مانیتور هم `amount = unit × cnt` می‌فرستد.
- **تاریخ‌ها:** روی صفحه‌ی اصلی هیچ تاریخی نمایش داده نمی‌شود؛ فقط در پنجره‌ی 📋 (`showHistoryPopup`). هر واریز یک تایم‌استمپ جدا دارد.
- **تنظیمات:** در `#settingsFundManageRows` هر صندوق یک `<select class="deposit-count-select" data-fund-index="N">` با گزینه‌های «۱ بار»/«۲ بار» دارد؛ با کم کردن تعداد، واریزهای اضافه و تایم‌استمپ‌هایشان کوتاه می‌شوند.
- **مانیتور (`getCumulativeDepositByDay`):** `payments[mi][fi]` را به‌عنوان تعداد می‌خواند و برای هر واریز از `history` تایم‌استمپ می‌گیرد؛ در نبود تاریخ، `unit × cnt` روی همان روز/کل حساب می‌شود.
- **چیدمان تنظیمات:** ردیف مدیریت صندوق **دو خطی** است (خط اول نام کامل صندوق، خط دوم کنترل «واریز/ماه» + دکمه‌های ویرایش/حذف). علت: در حالت یک‌خطی، `overflow:hidden` نام صندوق را روی صفحه گوشی به ~۱۴px له می‌کرد.
- **تم تاریک/روشن:** کل رنگ‌های اپ در `:root` به‌صورت CSS Variable تعریف شده‌اند و بلوک `body.dark-theme` آن‌ها را برای تم تاریک بازنویسی می‌کند (تاریک ملایم `#0f172a`، نه سیاه مطلق). دکمه‌ی چرخشی `#themeToggleBtn` **داخل ⚙️ تنظیمات** است (`toggleTheme()` / `initTheme()` / `applyTheme()`)، انتخاب در `localStorage.monthly_deposit_theme` (`light`/`dark`) ذخیره می‌شود و متاتگ `#metaThemeColor` هم هماهنگ می‌شود. پیش‌فرض روشن.
- **تله‌های تم (درس گران‌بها):**
  1. `body` باید رنگ متن پایه داشته باشد (`color: var(--text-head)`)؛ وگرنه عناصری که رنگ صریح ندارند (مثل `.month-total`) در تم تاریک با **سیاه پیش‌فرض مرورگر** رندر می‌شوند و نامرئی می‌شوند (کنتراست ۱.۶۵).
  2. هرگز `background: white` هاردکد نگذارید (مثل `.toggle-all-btn`)؛ از `var(--card-bg)` استفاده کنید.
  3. پاپ‌آپ‌های بلند باید `max-height: 85vh` + `overflow-y: auto` + تیتر `position: sticky` داشته باشند؛ وگرنه روی موبایل بلندتر از صفحه می‌شوند و **دکمه‌ی بستن بیرون صفحه می‌افتد** (کاربر گیر می‌کند).
  4. اعتبارسنجی کنتراست: با Puppeteer نسبت کنتراست WCAG هر سلکتور را حساب کنید؛ حداقل باید ≥ ۴.۵ (AA) و ترجیحاً ≥ ۶ باشد.
- **بعد از تغییر:** `CACHE_NAME` در `sw.js` بامپ شود (الان `emarat-portal-v79`).

### 📅 اپ «واریز ماهیانه» چندساله شد + برنامهٔ واریز هر ماه (v147)

- **مدل داده نسخه ۵:** `localStorage.fundManagerV10` = `{version:5, activeYear, years:{ "1405": {...}, "1406": {...} }}`.
  هر سال مستقل: `fundNames`، `monthlyAmounts`، `payments`، `history`، `depositCounts`، `depositPlan`.
  برای سازگاری با دیدبان و نسخه‌های قدیمی، آینهٔ **سال فعال** در ریشه هم نوشته می‌شود
  (`fundNames`, `monthlyAmounts`, `payments`, `history`).
- **`depositPlan[fi][mi]`** = سقف واریز همان ماه (۱ یا ۲). `depositCounts[fi]` = پیش‌فرض همهٔ ماه‌ها.
  `getFundMonthCap(fi, mi)` سقف واقعی را برمی‌گرداند و `getFundMonthCount`/`toggleDeposit`/رندر از آن استفاده می‌کنند.
- **UI تنظیمات:** کنار «واریز/ماه» یک دکمهٔ بازشو («📅 ماه‌های دو واریزی · N ماه») و داخلش ۱۲ ردیف تیک‌دار
  با شمارهٔ ۱..۱۲ و نام ماه؛ تیک = ۲ واریز، بدون تیک = ۱. پیش‌فرض بسته و خلاصهٔ تعداد را نشان می‌دهد.
  تغییر «واریز/ماه» هر ۱۲ ماه را ریست می‌کند ولی **تاریخچه را حذف نمی‌کند** (رفتار قدیمی `hist.length = cap` داده را پاک می‌کرد).
- **کم‌کردن ۲→۱:** واریز دوم از محاسبه خارج و دایره‌اش پنهان می‌شود، ولی `payments` و تایم‌استمپ‌ها سالم می‌مانند؛
  با برگشت به ۲، تیک دوباره ظاهر می‌شود.
- **سال نو خودکار:** `rolloverIfNeeded()` در بارگذاری، اگر سال شمسی جاری > `activeYear` باشد سال جدید می‌سازد
  (نام/مبلغ/`depositPlan` کپی، تیک‌ها خالی) و سال قبل در `#yearsArchive` **جمع‌شده و فقط مشاهده** می‌ماند.
  دکمهٔ «➕ شروع سال جدید» در تنظیمات هم هست (تأیید دو مرحله‌ای). اگر تاریخ دستگاه عقب باشد، فقط هشدار می‌دهد.
- **آرشیو:** کارت هر سال **بالای** فهرست ماه‌ها؛ باز کردن با کلیک. هر ماه: مجموع + چیپ صندوق‌ها با ✔/✔✔
  و تاریخ‌ها با کلیک (📋). هیچ کنترل ویرایشی ندارد.
- **بکاپ:** خروجی `version:5` با همهٔ سال‌ها؛ بازیابی، بکاپ‌های نسخهٔ ۲/۳ را خودکار مهاجرت می‌دهد
  (سال از جدیدترین تایم‌استمپ واریز، وگرنه سال جاری شمسی).
- **دیدبان:** فقط سال فعال را می‌بیند (آینهٔ ریشه)؛ سال‌های آرشیوی روی جمع فعلی اثر ندارند.
- **تست:** ۵۴ سنجهٔ رابط + ۲۴ سنجهٔ حفظ داده — مهاجرت v3، rollover، آرشیو، چیپ‌ها، ۲→۱ بدون حذف داده، سال دستی، بکاپ/بازیابی، سینک — همه پاس.
- **کنتراست:** کمینه ۴٫۶۲ (روشن) و ۱۰٫۲۹ (تاریک) · چیپ‌ها ۴۴px · صفر خطای کنسول.
- **بعد از تغییر:** `CACHE_NAME` → `emarat-portal-v147`.

---

## 📱 اپ اندروید اتوماسیون ثبت درصد ۴ و ۵ (fund-automation-android/)

### مشخصات فنی
- **applicationId:** `ir.omarat.fundautomation` (جدا از سایر اپ‌ها، بدون تداخل)
- **SharedPreferences:** `omarat_fund_automation_prefs` (رمزنگاری‌شده با Android Keystore)
- **SharedPreferences وضعیت:** `omarat_fund_automation_state`
- **نسخه:** 1.5.0 (versionCode 6) | minSdk 24 / targetSdk 34
- **آیکون:** از `gold4/icon-512.png` ساخته می‌شود (۵ چگالی + round + adaptive)
- **زبان:** Kotlin + ViewBinding + OkHttp + EncryptedSharedPreferences

### 📌 وضعیت فعلی (آخرین به‌روزرسانی: 1405/08/27)
| بخش | وضعیت |
|---|---|
| ورود به ایزی‌تریدر (SSO + auth-callback) | ✅ **حل شد** (v1.5.0) |
| استخراج سینرژی (صندوق ۵) | ✅ کار می‌کند (لایهٔ هوش مصنوعی) |
| استخراج آتیه مفید (صندوق ۴) | 🔧 **رفع شد** (v1.6.0) — منتظر تأیید روی گوشی |
| ثبت در صفحهٔ وب‌اپ (localStorage) | ✅ کار می‌کند |
| بکاپ گیت‌هاب با ادغام دوطرفه | ✅ **حل شد** (v1.5.0) |
| تست واحد (BackupMerger) | ✅ ۱۱ تست پاس |

**گام بعدی معلق:** رفع باگ ناوبری آتیه — منتظر تأیید کاربر و (در صورت امکان) آدرس دقیق صفحهٔ صندوق آتیه برای ناوبری مستقیم با `loadUrl`.

### 🏛️ معماری Local-First (بدون VPS، بدون سرور، بدون GitHub Actions)
- اپ خودش یک WebView می‌سازد، وارد `login.emofid.com/Login` می‌شود، تیک «این دستگاه را به خاطر بسپار» می‌زند، سپس به `m.easytrader.ir/portfolio-fill` می‌رود.
- **کروم نمی‌تواند اتوماسیون کند** — فقط WebView خودِ اپ.
- درصد در حافظهٔ داخلی اپ ذخیره می‌شود + بکاپ JSON با **GitHub API مستقیم** آپلود می‌شود (نه Actions).

### 🧩 فایل‌های کد
| فایل | مسئولیت |
|---|---|
| `MainActivity.kt` | صفحهٔ اصلی، دکمهٔ اجرا، OTP تعاملی، تنظیمات ⚙️، گزارش |
| `AutomationEngine.kt` | WebView + ورود + استخراج ۴ لایه (network/text/dom/ai) |
| `FundCalculator.kt` | فرمول درصد + منطق قله (INCREASE/RECOVERING/DECREASE/NEUTRAL) |
| `SessionStore.kt` | رمز و کوکی با Keystore (EncryptedSharedPreferences) |
| `BackupManager.kt` | آپلود بکاپ به گیت‌هاب + **خواندن محتوای موجود برای ادغام** |
| `BackupMerger.kt` | **موتور ادغام دوطرفهٔ امن** — حفظ تاریخچه بر اساس id یکتا |
| `WebAppStore.kt` | ساخت payload بکاپ + اسکریپت تزریق localStorage |
| `AiPageReader.kt` | لایهٔ Gemini (زنجیرهٔ مدل‌ها) |
| `JalaliDate.kt` | تبدیل میلادی به شمسی |
| `ReportBuilder.kt` | گزارش فارسی پایان اجرا |
| `WebViewActivity.kt` | نمایش صفحات محلی ثبت درصد |

### 🔄 کانال نمایش در وب‌اپ‌ها (مهم)
اپ بکاپ را در `gold4/gold4_backup.json` و `gold5/gold5_backup.json` آپلود می‌کند و هر دو وب‌اپ خودشان `autoSyncFromBackup` دارند → عدد را می‌بینند.
- `gold5/percent.html` از قبل داشت؛ `gold4/percent.html` هم اضافه شد (ادغام دوطرفه با محترم‌شمردن `trash`).
- `monitor/index.html` فقط می‌خواند (نمی‌نویسد) و از همان بکاپ تغذیه می‌شود.

### 🐛 باگ‌های رفع‌شدهٔ v1.1.0 (درس‌های گران‌بها)

#### ۱. تاریخ شمسی ۳۴۳۰ به‌جای ۱۴۰۵
- **ریشه:** الگوریتم قدیمی `gy - 621` می‌زد و بعد `33 * np` را هم اضافه می‌کرد → سال دو بار جابه‌جا می‌شد.
- **درمان:** الگوریتم استاندارد `jalaali-js`/`jdatetime` (پایهٔ ۳۳سالهٔ ۱۲۰۵۳روزه) در `JalaliDate.toJalali` + منطقهٔ زمانی `Asia/Tehran`.
- **درس:** هر الگوریتم تبدیل تاریخ را با حداقل ۷ تاریخ شناخته‌شده تست کن (نوروز، کبیسه، مرز سال).

#### ۲. استخراج همیشه «ناموفق» (هر چهار لایه)
سه علت هم‌زمان، و هر سه باید رفع شوند:
1. **تب «سایر» کلیک نمی‌شد.** صندوق‌های مفید زیر تب «سایر» هستند، نه تب پیش‌فرض «سهام». `openOtherTab()` اضافه شد (idempotent — اگر «سینرژی» در صفحه باشد، دوباره کلیک نمی‌کند).
2. **`innerText` در WebView اندروید `\n` نمی‌گذارد.** برخلاف Playwright، «سینرژی۲۵۰,۰۰۰,۰۰۰همسنگ ۲۵,۰۰۰,۰۰۰» به‌هم‌چسبیده می‌آید؛ پس پیمایش خط‌به‌خط بی‌فایده است. `scanBodyText` بازنویسی شد: پنجرهٔ ۲۰۰ کاراکتری بعد از کلیدواژه، تا اولین «همسنگ»/«تومان»/«کارگزاری»، سپس بزرگ‌ترین عدد ۶رقمی+.
3. **تاریخ ۳۴۳۰** خودش نشانهٔ باگ ۱ بود و اعتبارسنجی را هم خراب می‌کرد.
- **درس:** هرگز فقط به یک نمایش (Playwright) تکیه نکن؛ با Chromium واقعی و ماکت صفحه تست کن.

#### ۳. بکاپ سینرژی آپلود نمی‌شد
- فقط `gold4` آپلود می‌شد. `buildSynergyBackupPayload()` + آپلود `gold5/gold5_backup.json` اضافه شد.

#### ۴. 🚨 خطرناک‌ترین باگ — نابودی تاریخچهٔ بکاپ گیت‌هاب (v1.5.0)
- **نشانه:** پس از یک اجرای موفق، فایل `gold5/gold5_backup.json` در گیت‌هاب از **۶۰ رکورد به ۱ رکورد** رسید (۱۰۱۵ خط → ۱۲ خط). تاریخچهٔ ماه‌ها کار در یک لحظه رفت.
- **ریشه:** `BackupManager.uploadToGitHub()` فقط `sha` را می‌خواند (برای گرفتن مجوز بازنویسی از گیت‌هاب) ولی **محتوای فایل موجود را هرگز نمی‌خواند**. پس هر آپلود، کل فایل را با payload تازه (که فقط **یک** رکورد دارد) **جایگزین** می‌کرد. این نقض مستقیم قانون «ادغام دوطرفهٔ امن» در AGENTS.md است.
- **بازیابی داده:** نسخهٔ کامل در git history (`git show f51d8d2:gold5/gold5_backup.json`) سالم بود. با `git show` استخراج، رکورد تازهٔ اپ هم ادغام و فایل بازنویسی شد (۶۰ → ۶۱ رکورد). `baseNumber` با `newestRecord.rawNew` هم‌راستا شد.
- **درمان:** کلاس `BackupMerger` ساخته شد و `uploadToGitHub` اکنون **محتوای موجود را می‌خواند و ادغام می‌کند**:
  - `history`/`percents`/`trash` بر اساس **شناسهٔ یکتا** (`id`، وگرنه `timestamp`) ادغام می‌شوند.
  - رکوردهای **تازه برنده‌اند** (override)، رکوردهای قدیمی که در تازه نیستند دست‌نخورده می‌مانند.
  - خروجی بر اساس زمان مرتب می‌شود؛ `baseNumber` از جدیدترین رکورد گرفته می‌شود.
  - فرمت‌های چندگانهٔ زمان (ms عددی، رشتهٔ ISO، ثانیه‌ای، ارقام فارسی) پشتیبانی می‌شوند.
- **⚠️ درس طراحی:** ابتدا پنجرهٔ زمانی ۲ ثانیه‌ای برای تشخیص تکرار گذاشتم؛ تست واحد ثابت کرد این کار دو اندازه‌گیری واقعیِ نزدیک به هم را بی‌گناه حذف می‌کند. دادهٔ واقعی نشان داد هر رکورد `id` یکتا دارد، پس ادغام بر اساس `id` انجام شد. **تست واحد، باگ را قبل از کاربر گرفت.**
- **تست:** ۸ تست واحد در `BackupMergerTest` — از جمله «۶۰ رکورد نابود نمی‌شود»، «رکورد تکراری اضافه نمی‌شود»، «فایل نامعتبر داده را خراب نمی‌کند». (`gradle testDebugUnitTest`)

#### ۵. ⚠️ خطای دروغین «رمز/نام کاربری نادرست است» — ایستگاه auth-callback (v1.5.0)
- **نشانه:** لاگ می‌گفت «فرم ورود پیدا نشد» و بعد «پس از ورود هم به صفحهٔ پرتفوی نرسیدیم» با آدرسی مثل `https://m.easytrader.ir/auth-callback?code=...&state=...`.
- **نشانهٔ طلایی:** وجود `code=...` یعنی **SSO مفید ورود را تأیید کرده**؛ نام کاربری و رمز درست بوده. این خطا هیچ ربطی به رمز ندارد.
- **ریشه ۱:** `isOnPortfolio()` سخت‌گیرانه بود (`باید portfolio در URL باشد`) و `auth-callback` این واژه را ندارد → اپ فکر می‌کرد وارد نشده.
- **ریشه ۲:** اپ به `login.emofid.com/Login` می‌رفت؛ ولی چون نشست SSO فعال بود، مفید **فرمی نشان نمی‌داد** و بی‌درنگ ریدایرکت می‌کرد → «فرم ورود پیدا نشد». این پیام در واقع نشانهٔ ورودِ موفق بود، نه خطا.
- **درمان:**
  1. `isAuthCallback()` اضافه شد (`auth-callback`/`signin-oidc`/`callback?code=`).
  2. `waitForPortfolio()` اضافه شد: هر ۱ ثانیه URL را می‌خواند و به‌محض رسیدن به پرتفوی برمی‌گردد (تا ۴۵ ثانیه) — به‌جای مکث کور.
  3. `fillLoginForm()` اکنون `Boolean` برمی‌گرداند؛ اگر فرمی نبود، پیام «احتمالاً نشست SSO فعال است» ثبت می‌شود و **فرم خالی ارسال نمی‌شود**.
  4. `isStillOnLoginForm()` فقط وقتی «رمز اشتباه» اعلام می‌کند که فرم را واقعاً پر و ارسال کرده باشیم و دوباره فرم ظاهر شود.

#### ۶. ⚠️ «درصد ثبت شد ولی روی صفحهٔ وب‌اپ دیده نشد» — تابع مُرده (v1.4.0)
- **نشانه:** لاگ می‌گفت «📦 پشتیبان سینرژی در گیت‌هاب ذخیره شد» ✅، ولی در صفحهٔ سینرژی رکورد جدید نبود.
- **ریشه ۱ — تابع مُرده:** `WebAppStore.buildInjectScript()` که کارش نوشتن در `localStorage` وب‌اپ است، **هیچ‌جای پروژه صدا زده نمی‌شد** (فقط تعریف بود). کامنت `AutomationEngine` ادعا می‌کرد «نوشتن در localStorage داخل همین WebView انجام می‌شود» ولی چنین کدی وجود نداشت.
- **ریشه ۲ — origin متفاوت:** `localStorage` به **origin** گره خورده است. WebView اتوماسیون روی `https://m.easytrader.ir` است ولی وب‌اپ روی `file:///android_asset/webapp/...`. پس تزریق باید در WebView **جداگانه** با origin وب‌اپ انجام شود، نه در WebView اتوماسیون.
- **درمان:** کلاس `WebAppWriter` ساخته شد: صفحهٔ صندوق را در یک WebView با `allowFileAccess` بارگذاری می‌کند و اسکریپت را همان‌جا اجرا می‌کند. در `MainActivity` بعد از استخراج، برای هر صندوق `write()` صدا زده می‌شود.
- **ریشه ۳ — باگ ظریف `beforeunload` در gold4:** `gold4/percent.html` روی `beforeunload` به `saveData()` وصل است و `saveData` آرایهٔ **درون‌حافظه** را روی `localStorage` بازنویسی می‌کند. اگر فقط `localStorage` تزریق شود، هنگام بستن WebView رکورد **پاک می‌شود**. درمان: در پایان اسکریپت `window.reloadLocalData()` + `window.saveData()` صدا زده می‌شود (gold4 این توابع را گلوبال دارد). gold5 این مشکل را ندارد چون `beforeunload` ندارد.

#### ۷. 🚨 آتیه مفید اصلاً استخراج نمی‌شد — باگ «ALREADY» در ناوبری (رفع‌شده در v1.6.0)
- **نشانه در لاگ (v1.5.0):** ورود موفق ✅، سینرژی از لایهٔ هوش مصنوعی استخراج شد ✅، ولی آتیه از هیچ لایه‌ای نیامد:
  ```
  🗂 تب «سایر» از قبل باز بود.        ← دروغ! هیچ کلیکی رخ نداد
  ℹ️ تب «صندوق‌های مفید» نبود (شاید صندوق‌ها در همین صفحه‌اند).
  ```
- **ریشه:** در `clickTab()` (AutomationEngine.kt) شرط «از قبل باز است» روی **کل متن صفحه** تست می‌شد:
  ```javascript
  var already = /سینرژی|آتیه/.test(document.body.innerText || '');
  if (already) return 'ALREADY';
  ```
  روی صفحهٔ پرتفوی، واژهٔ «سینرژی» **به‌عنوان نام یک نماد سهام** در جدول هست (نه به‌عنوان تب صندوق). پس همیشه `ALREADY` برمی‌گشت و **هرگز روی تب کلیک نمی‌شد** → به تب «صندوق‌های مفید» و صفحهٔ آتیه نمی‌رسیدیم.
- **چرا هوش مصنوعی هم نجات نداد:** داده‌ای که **بارگذاری نشده** است، در متن صفحه نیست. آتیه در صفحهٔ پرتفوی وجود ندارد؛ پس لایهٔ ۴ هم دستش خالی بود. **مشکل، مسیریابی است نه استخراج.**
- **نکتهٔ کلیدی صفحهٔ آتیه:** مقدار ۳۹۷٬۶۱۵٬۸۶۹ ریال در صفحهٔ **جداگانهٔ صندوق** است («دارایی شما» با واحد ریال)، نه در جدول پرتفوی. آن صفحه برچسب «واحد» (۷٬۵۸۱) و «ریال» (۳۹۷٬۶۱۵٬۸۶۹) دارد و دکمه‌های «خرید/فروش/تراکنش‌ها».
- **درمان (v1.6.0):**
  1. شرط «فعال بودن» فقط از وضعیت **خودِ عنصر** خوانده می‌شود (`isActive()`: `aria-selected`/`aria-current`/کلاس فعال در ۴ سطح والد). اگر شک داشتیم، محتاطانه کلیک می‌کنیم — کلیک تکراری بی‌خطر است، ولی کلیک‌نکردن ناوبری را متوقف می‌کند.
  2. `openOtherTab()` → `navigateToFund()`: ناوبری **گام‌به‌گام با تأیید** (سایر → صندوق‌های مفید → خودِ صندوق).
  3. `tryClickLink()`: کلیک روی `a[href]`/`[role=button]`/`[role=tab]` — با **محافظ امنیتی** که هرگز دکمه‌های «خرید/فروش/برداشت/واریز/انتقال/سفارش» را لمس نمی‌کند.
  4. `dumpNavigationDiagnostics()`: اگر در پایان کلیدواژه پیدا نشد، همهٔ لینک‌های صفحه (`href`+متن) و عناصر صندوقی در لاگ ثبت می‌شوند تا **آدرس واقعی صفحه** لو برود.
- **درس:** ناوبری با کلیک شکننده است؛ ناوبری با URL پایدار است. همیشه شرط «وضعیت» را روی عنصر بسنجید، نه روی کل صفحه.

#### ۸. ⚠️ آتیه در پرتفوی پیدا نمی‌شد — کلیک دوم گم‌شده (v1.4.0)
- **نشانه:** در لاگ، فهرست تب‌های پرتفوی «سایر» را نداشت و آتیه هیچ‌جا نبود؛ فقط سینرژی/دارونو/همسنگ دیده می‌شدند.
- **ریشه:** `easytrader_automation.py` **دو کلیک** می‌زند: اول «سایر»، بعد «صندوق‌های مفید». اپ فقط «سایر» را می‌گشت.
- **درمان:** `openOtherTab()` به دو مرحله تقسیم شد: `clickTab(سایر)` سپس `clickTab(صندوق‌های مفید)`. تابع کمکی `clickTab(texts)` اضافه شد و بررسی می‌کند تب دیده‌شدنی باشد و کلیک تکراری نکند.

#### ۹. ⚠️ دروغ «نشست فعال» — صفحهٔ تبلیغاتی به‌جای پرتفوی (v1.3.0)
- **نشانه:** لاگ می‌گفت «✅ نشست فعال است» ولی آدرس بعدی `https://easytrader.ir/` بود و تب‌های پیداشده منوی سایت تبلیغاتی بودند (`پرتفوی | بازدهی | طرح حامی | دانلود اَپ | ...`)، نه تب‌های پرتفوی.
- **ریشه:** `run()` **اول** صفحهٔ ورود را لود می‌کرد و بعد `performLoginIfNeeded` با شرط شل `url.contains("portfolio-fill") || (url.contains("easytrader") && !body.contains("رمز"))` قضاوت می‌کرد. صفحهٔ تبلیغاتی `https://easytrader.ir/` هر دو شرط را رد می‌کرد (شامل «easytrader» و بدون «رمز») → «نشست فعال» دروغین → `return` بدون لود پرتفوی → هر ۴ لایه روی صفحهٔ اشتباه.
- **تفاوت با پایتون:** `easytrader_automation.py` **اول** به `portfolio-fill` می‌رود و **بعد** قضاوت می‌کند (`if "login.emofid.com" not in current_url and "ورود" not in body_text`). اپ برعکس عمل می‌کرد.
- **درمان:** (۱) جریان «پرتفوی-اول»: `run()` مستقیم `PORTFOLIO_URL` را لود می‌کند. (۲) `isOnPortfolio()` سختگیرانه: هاست باید `m.easytrader.ir` + مسیر `portfolio` داشته باشد و صفحهٔ ورود/تأیید نباشد. (۳) `dismissModals()` بستن پاپ‌آپ‌ها. (۴) اگر پس از ورود هم به پرتفوی نرسیدیم → `IllegalStateException` با آدرس واقعی.
- **درس:** تشخیص «وضعیت» را هرگز با شرط شلِ زیررشته‌ای روی دامنه انجام نده؛ دامنهٔ تبلیغاتی و زیردامنهٔ اپ (که زیررشتهٔ هم‌نام دارند) با `contains` از هم تفکیک نمی‌شوند.

#### ۱۰. ⚠️ بحرانی‌ترین باگ — WebView به صفحه اضافه نمی‌شد (v1.2.0)
- **نشانه:** همهٔ چهار لایهٔ استخراج شکست می‌خوردند، در حالی که لاگ می‌گفت «نشست فعال است» و هیچ لاگی از `openOtherTab` نبود.
- **ریشه:** در `MainActivity` کال‌بک این بود `{ /* WebView آماده شد */ }` و **هیچ‌جا `addView(webView)` صدا زده نمی‌شد.** یک WebView وصل‌نشده به پنجره، layout/render ندارد و **`document.body.innerText` رشتهٔ خالی برمی‌گرداند** (`innerText` به رندر نیاز دارد، برخلاف `textContent`). پس هر ۴ لایه روی متن خالی کار می‌کردند.
- **دو مدرک از لاگ:** (۱) «نشست فعال» → یعنی `bodyText()` خالی بود و شرط `!body.contains("رمز")` برقرار شد. (۲) پیام «تب سایر باز شد» غایب بود → `openOtherTab` عنصری ندید.
- **درمان:** ریشهٔ `activity_main.xml` از `ScrollView` به `FrameLayout` تغییر کرد + پنل `automationPanel` شامل `webViewContainer` (و `txtWebStatus`). در `MainActivity.attachAutomationWebView()` نمونهٔ WebView داخل کانتینر قرار می‌گیرد و پنل `VISIBLE` می‌شود؛ در `finally` پنل بسته می‌شود. **درس:** هر WebView اتوماسیون باید واقعاً به سلسله‌مراتب ویو وصل و دیده شود، وگرنه `innerText` همیشه خالی است.

#### ۱۱. باگ ظریف JSON در خواندن خروجی `evaluateJavascript` (v1.2.0)
- `evaluateJavascript` خروجی رشته‌ای را **JSON-encode** می‌کند: `"{\"inner\":\"خط۱\\nخط۲\"}"`.
- نسخهٔ اول `JSONObject(diag)` می‌زد → روی نقل‌قول شکست می‌خورد. `unquote` سادهٔ قبلی هم `\n` را زودتر از موعد به newline واقعی تبدیل می‌کرد و JSON را می‌شکست.
- **درمان:** `decodeJsonString()` با `JSONTokener` (ترتیب درست escapeها) در `bodyText`، `scanDom`، `sniffFromNetwork` و `openOtherTab`.

### 📋 لاک‌گذاری فراوان (v1.2.0 — برای عیب‌یابی از راه دور)
- `BODY_TEXT_PROBE`: طول `innerText` و `textContent`، `attached`، اندازهٔ viewport.
- نمونهٔ ۳۰۰ کاراکتر اول متن صفحه.
- `TAB_PROBE`: فهرست همهٔ متن‌های کوتاه صفحه (تب‌ها) — اگر نام تب عوض شد، سریع معلوم می‌شود.
- نتیجهٔ خام هر لایه (`✖ [لایهٔ N] نتیجه‌ای نداد`) + تعداد برخورد کلیدواژه‌ها در متن.
- URL فعلی صفحه پیش از هر استخراج.
- **درس:** در محیطی که به دستگاه کاربر دسترسی نداری، لاگ باید جای چشم تو را بگیرد.

### 🛰️ تزریق زودهنگام شنود شبکه (v1.2.0)
- `WebViewCompat.addDocumentStartJavaScript(webView, SNIFFER_JS, setOf("*"))` در `onPageStarted` — اسکریپت **پیش از** اسکریپت‌های صفحه اجرا می‌شود، پس `fetch` و `XMLHttpRequest` قبل از اولین درخواست SPA بازنویسی می‌شوند (نسخهٔ قبلی فقط `fetch` و فقط بعد از `onPageFinished`).
- XHR هم پوشش داده می‌شود؛ بعضی SPAها از XHR استفاده می‌کنند.

### 🆕 v1.1.0 — امکانات جدید
- **صفحهٔ انتخاب صندوق** (`assets/webapp/index.html`): دو دکمهٔ آتیه/سینرژی. پیش از این مسیر `gold4` در `WebViewActivity` هاردکد بود و سینرژی هیچ راه دسترسی نداشت. دکمهٔ بازگشت هم `canGoBack()` را رعایت می‌کند.
- **دو فیلد «مقدار پایه» در ⚙️:** بدون آن، اولین اجرا «پایه تنظیم نشده» می‌داد. ورودی ارقام فارسی/عربی را هم می‌پذیرد (`digits()`).
- **`cloud-sync.js` داخل assets = stub بی‌اثر:** اپ Local-First است و طبق طراحی از MantleDB استفاده نمی‌کند؛ این فایل فقط ۴۰۴ را رفع می‌کند و هیچ درخواست شبکه‌ای نمی‌فرستد. **فایل اصلی مخزن دست‌نخورده است.**
- **آیکون جدید:** فلش چرخشی (↻) + علامت درصد (%). تولید با Pillow از `/tmp/iconbuild/make_icon.py`. محتوا داخل ناحیهٔ امن آداپتیو (شعاع ≤۳۱٪) — `ic_launcher_foreground` شفاف + پس‌زمینهٔ گرادیان در `ic_launcher`/`ic_launcher_round`.

### 🛠️ بیلد
```bash
export JAVA_HOME=/tmp/androidbuild/jdk17
export ANDROID_HOME=/tmp/androidbuild/android-sdk
export ANDROID_SDK_ROOT=$ANDROID_HOME
export PATH=$JAVA_HOME/bin:/tmp/androidbuild/gradle-8.7/bin:$PATH
cd fund-automation-android
gradle testDebugUnitTest assembleDebug assembleRelease --no-daemon
```
خروجی: `app/build/outputs/apk/{release,debug}/`
بیلد خودکار: `.github/workflows/build_fund_apk.yml` (workflow_dispatch + push روی `main`/`S-15`).

#### 🔑 کلید امضای پایدار (Signing Key) — حل باگ «بسته با بستهٔ موجود تداخل دارد»
- **نشانه:** هنگام نصب APK جدید، اندروید می‌گفت «برنامه نصب نشد چون بسته با بستهٔ موجود تداخل دارد».
- **ریشه:** APK قبلی با **debug keystore** امضا شده بود که در `/tmp` بود و **پاک شد**. پس بیلد جدید یک `debug.keystore` **تازه** ساخت (SHA-256 متفاوت) → اندروید نصب را رد کرد. این مشکل **هر بار** تکرار می‌شد چون کلید debug موقتی است.
- **درمان:** یک **کلید release پایدار** ساخته شد (`emarat-fund.keystore`، RSA 2048، اعتبار ۱۰۰۰۰ روز، alias=`emarat-fund`) و APK release با آن امضا می‌شود.
- **فایل‌های حساس (در `.gitignore` — هرگز commit نشوند):**
  - `fund-automation-android/emarat-fund.keystore`
  - `fund-automation-android/keystore.properties`
  - تأیید: `git check-ignore -v <path>` باید هر دو را نشان دهد.
- **بیلد محلی امضاشده:**
  ```bash
  cd fund-automation-android
  gradle assembleRelease --no-daemon
  # خروجی: app/build/outputs/apk/release/app-release.apk
  # تأیید امضا:
  apksigner verify --print-certs app/build/outputs/apk/release/app-release.apk
  ```
- **GitHub Secrets لازم** (تا بیلد Actions هم امضاشده باشد):
  `ANDROID_KEYSTORE_BASE64` (کلید به base64)، `ANDROID_STORE_PASSWORD`، `ANDROID_KEY_ALIAS` (`emarat-fund`)، `ANDROID_KEY_PASSWORD`.
- **⚠️ محدودیت قطعی (غیرقابل دور زدن):** امضا بخشی از **هویت** اپ است. اگر اپ نصب‌شده با کلید A امضا شده باشد، فقط APKی با **همان کلید A** روی آن آپدیت می‌شود. اگر کلید A گم شده باشد، **هیچ راهی** برای آپدیت بدون حذف نصب وجود ندارد — نه با Android Studio، نه با ابزار دیگر. تنها راه: حذف اپ و نصب مجدد (دادهٔ محلی اپ پاک می‌شود؛ تاریخچهٔ صندوق‌ها در بکاپ گیت‌هاب سالم می‌ماند).
- **درس:** کلید امضا را **هرگز** در `/tmp` نگه ندار. از روز اول یک کلید release بساز و در GitHub Secrets ذخیره کن. `debug.keystore` برای انتشار مناسب نیست.

#### ⚠️ درس گران‌بها: محیط بیلد `/tmp` **موقتی** است
در 1405/08/27 پوشهٔ `/tmp/androidbuild` (JDK 17 + Android SDK + Gradle) **به‌کلی پاک شد** — چون `/tmp` موقتی است. **کدها در گیت سالم ماندند** (این ارزش «همه‌چیز در گیت» را ثابت کرد)، ولی بیلد محلی از صفر لازم شد.

**بازسازی سریع محیط (۳ دانلود):**
```bash
mkdir -p /tmp/androidbuild && cd /tmp/androidbuild
# ۱) JDK 17
curl -sL -o jdk.tar.gz "https://api.adoptium.net/v3/binary/latest/17/ga/linux/x64/jdk/hotspot/normal/eclipse?project=jdk"
tar xzf jdk.tar.gz && mv jdk-17* jdk17
# ۲) Gradle 8.7 (unzip نصب نیست → با پایتون استخراج کن)
curl -sL -o gradle.zip "https://services.gradle.org/distributions/gradle-8.7-bin.zip"
python3 -c "import zipfile; zipfile.ZipFile('gradle.zip').extractall('.')"
# ۳) Android cmdline-tools + SDK
curl -sL -o cmdtools.zip "https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip"
python3 -c "import zipfile; zipfile.ZipFile('cmdtools.zip').extractall('android-sdk-tmp')"
mkdir -p android-sdk/cmdline-tools && mv android-sdk-tmp/cmdline-tools android-sdk/cmdline-tools/latest
chmod +x android-sdk/cmdline-tools/latest/bin/*
export JAVA_HOME=/tmp/androidbuild/jdk17; export PATH=$JAVA_HOME/bin:$PATH
yes | android-sdk/cmdline-tools/latest/bin/sdkmanager --sdk_root=$PWD/android-sdk \
  "platform-tools" "platforms;android-34" "build-tools;34.0.0"
chmod +x gradle-8.7/bin/gradle
echo "sdk.dir=/tmp/androidbuild/android-sdk" > <repo>/fund-automation-android/local.properties
```
**نکات:** `unzip` در این محیط نصب نیست → از `zipfile` پایتون استفاده کن. `sdkmanager` و `gradle` بدون `chmod +x` خطای Permission denied می‌دهند. `local.properties` در `.gitignore` است و باید دستی ساخته شود.
**راه امن‌تر:** به‌جای بیلد محلی، از **GitHub Actions** استفاده کن — روی سرور گیت‌هاب اجرا می‌شود و به این محیط وابسته نیست.

### 🐛 نکات و تله‌ها
- `local.properties` (شامل `sdk.dir`) باید در `.gitignore` باشد (اینجا هست).
- الگوی `*.png` در `.gitignore` آیکون‌های mipmap را نادیده می‌گرفت → استثنا اضافه شد:
  `!fund-automation-android/app/src/main/res/mipmap-*/ic_launcher*.png`
- در پوشهٔ `drawable` نباید هم `ic_launcher_foreground.png` و هم `.xml` باشد (تعارض AAPT).
- رمز و توکن‌ها **فقط** در `SessionStore` (رمزنگاری‌شده) — هیچ‌گاه hardcode یا در گزارش.

---

## 📱 اپ اندروید اتوماسیون صندوق‌ها (`fund-automation-android/`)

### معماری
- **applicationId:** `ir.omarat.fundautomation` | versionName 1.7.0 (versionCode 8)
- minSdk 24 / targetSdk 34 | Kotlin + WebView + Room-less (SharedPreferences + فایل JSON)
- ورود به ایزی‌تریدر: WebView واقعی + رمز ذخیره‌شده در `EncryptedSharedPreferences` (Android Keystore)
- OTP دستی از کاربر | کوکی نشست در WebView باقی می‌ماند
- فقط دکمهٔ «▶️ شروع اتوماسیون» (بدون زمان‌بندی، طبق تصمیم کاربر)

### 🐛 باگ بحرانی استخراج — جداکنندهٔ هزارگان فارسی (v1.7.0)
- **ریشه:** `toEnglishDigits` فقط ارقام را تبدیل می‌کرد، ولی `٬` (U+066C) و `،` (U+060C) را نه. پس «۲۲۰٬۳۵۱٬۲۶۰» → «220٬351٬260» و regex `[\d,]{6,}` هیچ عددی پیدا نمی‌کرد → **هر چهار لایهٔ استخراج می‌شکست**، حتی وقتی صفحهٔ درست باز بود.
- **درمان:** کلاس خالص `FundTextScanner` (بدون Android) که نرمال‌سازی را انجام می‌دهد: ارقام فارسی/عربی → لاتین، `٬`/`،` → `,`، حذف فاصلهٔ نازک/نیم‌فاصله/کنترل RTL. **نقطهٔ اعشار دست‌نخورده می‌ماند** (تبدیل `.` به `,` باعث عدد غلط در درصدها می‌شد).
- **تست:** `FundTextScannerTest` — ۱۲ تست با دادهٔ واقعی اسکرین‌شات‌های کاربر (۳۹۷٬۶۱۵٬۸۶۹ آتیه و ۲۲۰٬۳۵۱٬۲۶۰ سینرژی).

### 🗺️ ناوبری — دو صندوق در دو صفحهٔ متفاوت
- **سینرژی (۵)** روی **پرتفوی** (`/portfolio-fill`) است، در جدول نمادها. **نباید از پرتفوی خارج شد.** نسخهٔ پیشین همیشه اول به تب «سایر» می‌رفت → سینرژی هرگز خوانده نمی‌شد.
- **آتیه (۴)** روی **صندوق‌های مفید** (`/menu/funds`) است. با `loadUrl` **مستقیم** می‌رود؛ کلیک روی `span` در SPA ناوبری نمی‌کند (درس گران‌بهای v1.6.0).
- **الگوی ستونی:** در پرتفوی، «ارزش فعلی» بزرگ‌ترین عدد ۶رقمی+ پنجره تا نماد بعدی («همسنگ») است. در صندوق‌ها، مرز پنجرهٔ آتیه «ممتاز»/«امید توسعه» است تا اعداد صندوق‌های دیگر قاطی نشوند.

### 🔐 ترتیب طلایی OTP (از `easytrader_automation.py`)
۱. کد را در فیلد بگذار → ۲. تیک «تایید دو مرحله برای این سیستم لازم نیست» را بزن → ۳. **آخر** فرم را ارسال کن.
نسخهٔ پیشین اول submit می‌کرد و بعد تیک می‌زد؛ صفحه عوض می‌شد و تیک هرگز زده نمی‌شد → هر بار OTP دوباره.

### 🚫 جلوگیری از ثبت تکراری
`WebAppReader` درصدهای وب‌اپ را می‌خواند؛ اگر کاربر امروز **دستی** ثبت کرده باشد (`source != "automation"`)، اتوماسیون آن صندوق را دست‌نخورده رها می‌کند. ثبت‌های خودِ اتوماسیون نادیده گرفته می‌شوند تا دوباره‌اجرا در همان روز مسدود نشود.

### 📦 پشتیبان‌گیری و بازیابی داخل اپ
- `LocalBackupManager`: فایل JSON در `filesDir/backups/` با نام `fund-backup-<stamp>-<manual|auto>.json`؛ نگه‌داشت ۲۰ تای آخر.
- `WebAppWriter.readKeys/writeKeys`: خواندن/نوشتن `localStorage` وب‌اپ (origin جداگانه).
- **قبل از هر بازیابی، یک بکاپ ایمنی (`-auto`) از وضعیت فعلی گرفته می‌شود.**
- اشتراک‌گذاری بکاپ با `FileProvider` (`${applicationId}.fileprovider` + `res/xml/file_paths.xml`).
- بازیابی هم قالب خود اپ (`{data:{...}}`) و هم قالب خام بکاپ وب‌اپ‌ها را می‌پذیرد.

### 🎨 استایل اعداد پایه
`txtAtieBase`/`txtSynergyBase` = ۲۱sp سبز پررنگ | `txtAtiePercent`/`txtSynergyPercent` = ۲۶sp سبز پررنگ. برچسب‌های کوچک («مقدار پایه» / «آخرین درصد») بالای اعداد.

### 🏗️ بیلد
```bash
export JAVA_HOME=/tmp/androidbuild/jdk17
export ANDROID_HOME=/tmp/androidbuild/android-sdk
export PATH=/tmp/androidbuild/gradle-8.7/bin:$JAVA_HOME/bin:$PATH
gradle test assembleRelease assembleDebug --no-daemon
```
خروجی: `app/build/outputs/apk/{release,debug}/` | امضا: `emarat-fund.keystore` + `keystore.properties`
- **تست:** ۲۳ تست JVM (دیباگ) / ۴۶ در کل — همه پاس.

### 🐛 باگ «درصد ۰.۰۰٪» و بی‌دقتی گرد کردن (v1.8.0)
سه ریشهٔ هم‌زمان باعث می‌شد درصد واقعی صفر دیده شود:
1. **گرد کردن پیش از ذخیره:** `FundCalculator` درصد را با `roundTo2` گرد می‌کرد. تغییر واقعی سینرژی `+0.003428%` بود (۷٬۵۱۱ ریال روی پایهٔ ۲۱۹ میلیونی) → با ۲ رقم اعشار **صفر** می‌شد و همان صفر در `percents[].value` ذخیره می‌گشت. **درمان:** دقت ۶ رقم حفظ می‌شود؛ گرد کردن فقط هنگام نمایش.
2. **نمایش با دو رقم ثابت:** `%.2f` همان مقدار ریز را «۰.۰۰٪» نشان می‌داد. **درمان:** `PercentFormatter` با **دقت تطبیقی** (۰٫۰۱٪→۴ رقم، ۱٪→۳ رقم، بزرگ‌تر→۲ رقم). «۰٫۰۰٪» دیگر نمایش داده نمی‌شود مگر تغییر واقعاً صفر باشد.
3. **ذخیرهٔ درصد گردشده در وب‌اپ:** فیلد `percents[].value` همان رشتهٔ `%.2f` را می‌گرفت. **درمان:** فیلد جدید `rawPercent` با دقت ۶ رقم در کنار `percent` نمایشی؛ هم در `localStorage` و هم در بکاپ.

**نکتهٔ مهم:** آتیه واقعاً ۰٪ بود، نه باگ — تاریخ «بروز رسانی دارایی» در صفحه `1405/08/25` بود (منبع هنوز عدد تازه نداده). حالا این تاریخ در گزارش می‌آید و اگر پایه=جدید باشد، گزارش صریح می‌گوید «مقدار منبع تغییر نکرده؛ صفر درصد درست است».

### 📚 پایه از تاریخچهٔ وب‌اپ خوانده می‌شود (v1.8.0)
- `WebAppReader.lastHistoryBase()` آخرین مقدار پایه را از آرایهٔ `history` وب‌اپ می‌خواند (منبع حقیقت واحد)، چون کاربر ممکن است داخل خود صفحهٔ وب‌اپ دستی ثبت کرده باشد و اپ بی‌خبر باشد.
- هر دو شکل رکورد پوشش داده می‌شود: `rawNew` (عدد خام اپ‌های `calculator`) و `new` (رشتهٔ جداکننده‌دار اپ‌های `percent`). بزرگ‌ترین تایم‌استمپ برنده است، نه آخرین ایندکس.
- اگر تاریخی نبود، به `prefs` اپ برمی‌گردد (fallback).

### ⏳ انتظار هوشمند هیدریشن (v1.8.0)
- `awaitNumbersReady()` جای تأخیر ثابت ۸ ثانیه را گرفت: تا آمدن **اولین عدد معتبر** صبر می‌کند (سقف ۳۰ ثانیه) و در این فاصله هر ۵ ثانیه مودال‌ها را می‌بندد.
- **علت:** در لاگ واقعی، پرتفوی ساعت ۱۱:۵۰:۲۶ همه‌چیز **صفر** نشان می‌داد و فقط ۱۱:۵۰:۴۰ درست شد. تأخیر ثابت ۸ ثانیه کافی نبود.

### 🪟 مقاوم‌سازی پنجرهٔ استخراج (v1.8.0)
- پنجرهٔ سینرژی دیگر فقط به «همسنگ» تکیه نمی‌کند: مرزهای پایان `همسنگ`/`خرید`/`فروش`/`کل دارایی`/`یادداشت`/`هشدار`/`سود و زیان`.
- پنجرهٔ آتیه هم مرزهای بیشتر: `ممتاز`/`امید توسعه`/`سایر صندوق‌های مفید`/`تاریخ بروز رسانی`.
- **علت:** لایهٔ شنود API در اجرای واقعی هر دو بار شکست خورد (۳۲۷۶ و ۸۹۰۱ کاراکتر بود ولی عدد معتبر نداشت) و فقط اسکن متن نجات داد.

### 🧪 تست‌ها (v1.8.0)
- **۳۷ تست JVM** (دیباگ) — قبلاً ۲۳ بود. فایل‌های جدید: `PercentPrecisionTest` (۷ تست دقت درصد با عدد واقعی ۷٬۵۱۱ ریال) و `FundWindowResilienceTest` (۷ تست پایداری پنجره + تاریخ منبع).

### 💥 باگ بحرانی «هر دو صندوق دست‌نخورده رها شد» + «پایهٔ سینرژی = عدد آتیه» (v1.9.0)
سه ریشهٔ هم‌زمان که با هم لاگ «اتوماسیون هیچ کاری نکرد» را ساختند:
1. **پایهٔ سینرژی، عدد آتیه شد.** صفحات وب‌اپ روی `file://` هستند و در WebView اندروید **همه یک origin مشترک** دارند، پس `localStorage` مشترک است. اسکریپت خواندن مشترک (`READ_SCRIPT`) همیشه اول `mofid_atie_history` را می‌خواند و برای صفحهٔ سینرژی هم همان را برمی‌گرداند. **درمان:** اسکریپت جدا برای هر صندوق (`ATIE_READ_SCRIPT` / `SYNERGY_READ_SCRIPT`) + پارامتر الزامی `fund` در `WebAppReader.manualEntries/lastHistoryBase`.
2. **«امروز دستی ثبت شده» دروغین.** `manualEntries` نامش «دستی» بود ولی فیلتر `manual` را اعمال نمی‌کرد و **همهٔ** رکوردها را برمی‌گرداند؛ پس رکورد خودِ اتوماسیون (`source=automation`) هم «ثبت دستی امروز» شمرده می‌شد و اپ خودش را رد می‌کرد. **درمان:** `.filter { it.manual }`.
3. **استخراج آتیه هرگز اجرا نشد** — نتیجهٔ زنجیره‌ای باگ ۲ (هر دو صندوق `skip` شدند).

**افزوده‌های v1.9.0 (موتور محاسبهٔ خود وب‌اپ):**
- فایل جدید `WebAppCalculator.kt`: صفحهٔ `goldN/calculator.html` را در WebView باز می‌کند، دو عدد را در فیلدهای خودش می‌گذارد و **تابع خودش** (`calculateAndSave(false)`) را صدا می‌زند تا **نوع تغییر** (increase/recovering/decrease) و **قله** عیناً از منطق وب‌اپ بیاید. درصد همچنان با **دقت ۶ رقم از اپ** محاسبه می‌شود (وب‌اپ فقط `toFixed(2)` می‌دهد و همان باگ «۰٫۰۰٪» بود).
- `calculateAndSave(false)` یعنی **تاریخچه را وب‌اپ نمی‌نویسد**؛ نوشتن با اسکریپت اپ انجام می‌شود تا فیلد `source=automation` حفظ شود. اگر مستقیم `addPercent()` صدا زده می‌شد، رکورد **بدون `source`** ذخیره می‌شد و باگ تشخیص تکراری **برمی‌گشت**.
- `WebAppStore.buildInjectScript` پارامتر `peak: Long?` گرفت و قله را در `pension_peakNumber`/`sinergy_peakNumber` می‌نویسد (وگرنه قلهٔ موتور وب‌اپ گم می‌شد).
- نگاشت «کلاس CSS → نوع تغییر» در `WebAppCalculator.typeFromClassName` و در **کاتلین** انجام می‌شود (نه در رشتهٔ JS) تا مستقل از مرورگر و قابل تست باشد.
- `FundOutcome` دو فیلد `engineType` و `enginePeak` گرفت؛ `MainActivity` قلهٔ موتور را در `prefs` و در حافظهٔ وب‌اپ هر دو ذخیره می‌کند.
- **تست‌های جدید:** `ManualEntryFilterTest` (۲ تست) + `EngineTypeMappingTest` (۵ تست) → **جمع ۴۴ تست، ۰ شکست**.
- نسخه: versionCode 9→10، versionName 1.8.0→1.9.0؛ امضای APK پایدار (SHA-256: `4603b639...`).


### 🔁 ثبت خودکار درصد در «تب ثبت درصد» (v1.10.0 وب‌اپ)
**مسئله:** کاربر در تب «🏆 محاسبه تغییرات» عدد جدید را می‌زد و درصد فقط در **تاریخچه** ذخیره می‌شد؛ برای دیدن آن در «📊 ثبت درصد» (تب اول) باید دستی هم وارد می‌کرد.

**راه‌حل (گزینهٔ امن با تشخیص تکراری):** بعد از `addToHistory(...)` در هر `goldN/calculator.html`، تابع `syncPercentToList(percentFixed, Date.now())` صدا زده می‌شود و درصد را در **فهرست تب اول** هم می‌نویسد — **فقط اگر** همان **روز شمسی** با همان مقدار (تلورانس ۰٫۰۰۵) قبلاً ثبت نشده باشد.

- **کلید ذخیره‌سازی هر اپ (مهم!):**

| اپ | فایل | کلید فهرست درصد | شکل داده |
|---|---|---|---|
| gold | `gold/` | `percents` | آرایه |
| gold2 | `gold2/` | `kian_percents` | آرایه |
| gold3 | `gold3/` | `stock____________tas9yl_new_unified` | **شیء** (`percents` داخلش) |
| gold4 | `gold4/` | `mofid_atie_percents` | آرایه |
| gold5 | `gold5/` | `energy_fund_synergy` | **شیء** |
| gold6 | `gold6/` | `cement_factory_percents` | **شیء** |
| gold7 | `gold7/` | `ahang_kian_percents` | **شیء** |
| gold8 | `gold8/` | `pharma_kian_percents` | **شیء** |

- **حفظ دادهٔ شیء‌محور:** `writePercentList` شیء را **merge** می‌کند (فقط `percents` را عوض می‌کند) تا `goal`/`notes`/`trash`/`periodTarget`/`achievedPeriods`/`initialCapital` **دست‌نخورده** بمانند.
- **روز شمسی:** با `Intl.DateTimeFormat('fa-IR', {year,month,day})` — همان تقویمی که کاربر می‌بیند (تصمیم تأییدشدهٔ کاربر).
- **رکورد خودکار** با `source: 'automation'` ذخیره می‌شود → در فهرست با نشان 🤖 نمایش داده می‌شود.
- **پیام‌ها:** موفق → «✅ درصد در تب «ثبت درصد» هم ثبت شد»؛ تکراری → «⚠️ این درصد امروز قبلاً در تب ثبت درصد هست».
- **به‌روزرسانی زنده:** در هر `goldN/percent.html` شنوندهٔ `storage` اضافه شد که با تغییر کلید فهرست، `window.__emaratAutoSync()` را صدا می‌زند و فهرست را بدون رفرش به‌روز می‌کند. (gold4 از قبل شنونده داشت → دست‌نخورده.)
- **عدد پایه عمداً خودکار به‌روز نمی‌شود** (تصمیم کاربر: خودش دستی می‌زند).
- **تست:** ۵۸ تست jsdom روی هر ۸ اپ (ثبت، تکراری، حفظ دادهٔ شیء، به‌روزرسانی زنده) + ۱۱ تست منطق خالص — همه موفق.
- **بامپ:** `CACHE_NAME` → `emarat-portal-v82`؛ `gold4/gold5` در `fund-automation-android/.../assets/webapp/` همگام شد.

### 📱 APK اندروید v1.10.0 (نسخهٔ ثبت خودکار درصد)
- `versionCode 10→11`، `versionName 1.9.0→1.10.0` در `fund-automation-android/app/build.gradle`.
- **دلیل نسخه:** assets وب‌اپ (`gold4`/`gold5`) با قابلیت «ثبت خودکار درصد در تب ثبت درصد» همگام شدند.
- **امضای APK پایدار:** SHA-256 گواهی `4603b639c0ed4480630c6db3598e5112f97b85f4aed6ac55d501b886b94e9585` (بدون تغییر نسبت به v1.9.0) → **نصب درجا روی نسخهٔ قبلی کار می‌کند** و `localStorage` کاربر حفظ می‌شود.
- **بیلد محلی (بدون VPN):** `JAVA_HOME=/tmp/androidbuild/jdk17`, `ANDROID_HOME=/tmp/androidbuild/android-sdk`, `gradle` از `/tmp/androidbuild/gradle-8.7/bin`. خروجی: `app/build/outputs/apk/{release,debug}/`.
- **تأیید محتوا:** با `zipfile` پایتون چک شد که `assets/webapp/gold4|gold5/{calculator,percent}.html` کد جدید (`syncPercentToList`, `__emaratAutoSync`) را دارند.
- **تحویل:** APK در `.gitignore` است (`*.apk`)؛ پس از طریق **GitHub Release** منتشر می‌شود (مثل نسخه‌های قبلی)، نه کامیت.

---

## 🌾 اپ «ثبت درصد ۹» — سهم غبهار (gold9/) — آیکون‌های تصویری اختصاصی

### هویت
- **نام درون‌برنامه:** «سهم غبهار» (`.brand-title`) + زیرعنوان «کشت وصنعت بهاران گلبهار خراسان» (`.brand-subtitle`).
- **`<title>`:** `ثبت درصد 9 · سهم غبهار` | `manifest.name`: `ثبت درصد 9` (بدون کلمهٔ حساس).
- **کلیدهای ذخیره‌سازی:** `baharan_percents` (شیء: percents/trash/goal/notes/…)، `baharan_history`، `baharan_baseNumber`، `baharan_peakNumber`.
- **مانیتور:** از قبل پشتیبانی می‌شود — `MONITOR_HISTORY_KEYS[9] = "baharan_history"` و `localStorage.getItem("baharan_percents")` در `getAllAppsPercentData()`.

### 📦 خط تولید دارایی تصویری (۲۱ خانه از ۲ شیت)
- شیت A (۴×۳ = ۱۲ آیکون کوچک) + شیت B (۳×۳ = ۹ بنر) + ۱ پس‌زمینه.
- **دام بزرگ هاله (halo):** مدل دور هر خانه یک **کارت تیره** کشیده بود؛ آستانهٔ آلفای سست (lo=10) آن را نیمه‌شفاف نگه می‌داشت و روی پس‌زمینهٔ روشن «هاله» می‌شد. آستانهٔ نهایی: **lo=55, hi=105** (رمپ آلفا) + decontamination رنگ لبه. فاصلهٔ رنگی گاتر: p95 ≈ ۴۸.
- **اعتبارسنجی برش با roundtrip** (بازسازی تصویر از روی برش‌ها): خطای ۰.۱–۰.۶ از ۲۵۵، محتوای گم‌شده < ۰.۵٪. **متریک «halo%» گمراه‌کننده بود** (سایهٔ طبیعی اجسام را هم می‌شمرد) — به‌جایش از roundtrip و بازبینی بصری استفاده کن.
- خروجی: `gold9/assets/a01..a12.png` + `aNN@2x.png` + `b01..b09.webp` (۳۳ فایل، ~۷۹۵KB).

### 🎯 نگاشت آیکون → جای UI (تأییدشده با تحلیل ASCII/shape، نه حدس)
| # | محتوا | جای استفاده |
|---|---|---|
| a01 | دفتر/لیست | تب «ثبت درصد» |
| a02 | نمودار ستونی | تب «محاسبه تغییرات» + هدر باکس آمار |
| a03 | برچسب | تب «ثبت ابطال» |
| a04 | نمودار رشد صعودی | تب «مدیریت رشد» |
| a05 | سکه | کارت «سود کل» |
| a06 | ماشین‌حساب | کارت «تعداد معاملات» |
| a07 | مدال | کارت «بهترین معامله» |
| a08 | فلش رو به بالا (زیتونی) | حالت `increase` در تاریخچه |
| a09 | فلش بازگشتی | حالت `neutral` |
| a10 | فلش رو به پایین (نارنجی) | حالت `decrease` |
| a11 | قله/کوه | برچسب «بالاترین عدد ثبت‌شده / قله» |
| a12 | ابر | دکمه‌های بکاپ/گیت‌هاب |

### 🖼️ جای بنرها
- `b01` → empty-state فهرست درصد (بالای پیام «هنوز درصدی ثبت نشده»)
- `b02` → هدر صفحهٔ `calculator.html`
- `b03` → هدر صفحهٔ `price.html`
- `b04` → هدر صفحهٔ `growth.html`
- `b05..b09` فعلاً استفاده نشده (رزرو برای بخش‌های آینده) — ولی در `ASSETS` کش می‌شوند.

### 🎨 کنتراست روی پس‌زمینهٔ روشن (مهم)
- پس‌زمینهٔ هنری **روشن** است: میانگین روشنایی ۱۲۴، اوج ۲۴۶. متن اپ روشن است (`--text-dark: #f6f8e8`).
- **راه‌حل: کارت ۹۲٪ کدر کافی است — overlay لازم نیست.** محاسبهٔ بدترین حالت (پس‌زمینهٔ ۲۴۶ زیر کارت): کنتراست متن **۱۰.۲** (حد AA = ۴.۵). با overlay 0.3 به ۱۱.۲ می‌رسد ولی چون ۱۰.۲ از قبل عالی است، overlay اضافه نشد (تصویر تمیزتر می‌ماند).
- `index.html` (پوستهٔ تب‌ها) پس‌زمینه ندارد چون **iframe کاملاً آن را می‌پوشاند** (تأییدشده: ۳۹۰×۷۴۵ هر دو) و پس‌زمینه از خود iframe می‌آید.

### 🐛 دو کنتراست شکسته که در همین کار رفع شد
| دکمه | قبل | بعد | نسبت |
|---|---|---|---|
| «ذخیره» تنظیمات گیت‌هاب (percent) | `#7fa336` | `#5f7d24` | ۲.۹۲ → **۴.۷۲** |
| حذف تاریخچه (calculator/price) | `#ef4444` | `#c53030` | ۳.۷۶ → **۵.۴۷** |
- **درس:** `#7fa336` و `#ef4444` با متن سفید **زیر استاندارد AA** هستند. برای سبز برند از `#5f7d24` و برای قرمز خطر از `#c53030` استفاده کن.
- **مثبت کاذب در تست کنتراست:** دکمه‌های گرادیانی (`background-image` بدون `background-color`) و دکمه‌های ایموجی‌محور (مثل 💡) را نادیده بگیر.

### ⚠️ دام `.gitignore` (تکرار همان درس اندروید)
الگوی `*.png` در `.gitignore` **همهٔ ۳۳ آیکون را نادیده می‌گرفت**. استثنای صریح اضافه شد:
```
!gold9/assets/*.png
```
**همیشه بعد از افزودن دارایی تصویری:** `git add -An <dir>` بزن و بشمار — اگر تعداد صفر یا کمتر از انتظار بود، استثنا لازم است.

### 🔌 اتصال کامل (تأییدشده)
| مسیر | وضعیت |
|---|---|
| پورتال `index.html` → `{id:'gold9', title:'ثبت درصد 9', url:'gold9/index.html'}` | ✅ از قبل |
| `sw.js` ASSETS + `CACHE_NAME` | ✅ ۳۳ دارایی اضافه، v85 → **v86** |
| `cloud-sync.js` در `gold9/index.html` | ✅ از قبل (`../cloud-sync.js`) |
| بکاپ گیت‌هاب (`triggerAutoGithubSync` با debounce ۱s) | ✅ از قبل، فایل `gold9_backup.json` |
| `autoSyncFromBackup()` از `gold9_backup.json` | ✅ از قبل |
| مانیتور (`monitor/index.html`) | ✅ از قبل (app id 9) |
| شاخهٔ استقرار | `S-17` → merge در `main` → GitHub Pages |

### ✅ چک‌لیست تست این اپ
1. `document.images` → `broken` باید خالی باشد در هر ۵ صفحه.
2. ثبت درصد از UI → `baharan_percents` باید **همهٔ** کلیدها را داشته باشد (`percents, trash, goal, notes, highlightedStates, periodTarget, achievedPeriods`).
3. حذف آخرین درصد → `.empty-state` با بنر `b01.webp` و `naturalWidth > 0`.
4. آفلاین واقعی: سرور را خاموش کن، رفرش کن → عنوان/زیرعنوان/۴ تب باید بیایند.
5. کنتراست: بدترین حالت ≥ ۴.۵ (اینجا ۱۰.۲).

---

## 📥 قابلیت «ورود قیمت ابطال از فایل سایت» (price-import.js)

### دامنهٔ پوشش
فقط اپ‌هایی که **تب «ثبت ابطال»** دارند: `gold3`, `gold5`, `gold6`, `gold7`, `gold8`, `gold9`.
`gold`, `gold2`, `gold4` این تب (و فایل `price.html`) را ندارند → این قابلیت هم ندارند.

### قانون طلایی: کپی محض عدد
عدد دقیقاً همان‌طور که در فایل اکسل است ذخیره می‌شود. **هیچ تقسیم، ضرب، تبدیل ریال↔تومان یا گرد کردن انجام نمی‌شود.**
اگر مقیاس اعداد فایل با دادهٔ موجود خیلی فرق کند (بیش از ۸ برابر)، فقط یک **هشدار** نشان داده می‌شود و کاربر خودش تصمیم می‌گیرد.

### تشخیص ستون قیمت (به ترتیب اولویت)
1. ستونی که هم `قیمت` دارد هم `ابطال` → مثلاً `قیمت ابطال واحد ممتاز` در غبهار (`51938`)
2. ستونی که هم `NAV` دارد هم `ابطال` → مثلاً `NAV ابطال` در دارونو/سیمان
3. هر ستون `ابطال` که `ارزش|تعداد|بازدهی` نباشد
- غلط تایپی رایج سایت `ابظال` (ظ به‌جای ط) هم پذیرفته می‌شود.
- فایل‌هایی که فقط درصد بازدهی دارند (مثل `DailyAssetStructure.xlsx`) → پیام واضح و رد.

### منطق ضدتکرار
- کلید مقایسه: **تاریخ شمسی نرمال‌شده** (`YYYY.MM.DD`، صفر پیشرو اجباری).
- ۴ وضعیت: `new` (🟢 بعد از آخرین تاریخ) / `duplicate` (🟡 همان تاریخ قبلاً ثبت شده) / `old` (🟠 قبل از آخرین تاریخ) / `invalid` (🔴 قیمت نامعتبر).
- فقط `new`ها ثبت می‌شوند؛ هیچ رکوردی بازنویسی یا حذف نمی‌شود.
- رکورد واردشده: `{id, date, timestamp, price, source:'excel-import'}`.
- دکمهٔ ثبت وقتی `new === 0` باشد **غیرفعال** است.

### خواندن فایل بدون CDN
`JSZip` از `vendor/jszip/jszip.min.js` (همان نسخهٔ مخزن) — `xlsx` یک zip است و با `DOMParser` پارس می‌شود. هیچ وابستگی خارجی ندارد.
مسیرها **نسبی** هستند: `../vendor/jszip/jszip.min.js` و `../price-import.js` (فایل در ریشهٔ مخزن است، مشترک بین همهٔ اپ‌ها).

### تم‌دهی
ماژول از CSS Variable استفاده می‌کند: `--pi-accent`, `--pi-accent-fg`, `--pi-border`, `--pi-head-bg`, `--pi-drop-bg`, `--pi-hot-bg`.
هر اپ رنگ خودش را در `mount({accent, accentFg})` می‌دهد:

| اپ | accent | accentFg |
|---|---|---|
| gold3 | `#60a5fa` | `#04203a` |
| gold5 | `#47cfb1` | `#06251f` |
| gold6 | `#3bc9b0` | `#0a2f28` |
| gold7 | `#a78bfa` | `#1b1035` |
| gold8 | `#14b8a6` | `#032726` |
| gold9 | `#a3b544` | `#1b2410` |

### نحوهٔ mount در هر price.html
```html
<script src="../vendor/jszip/jszip.min.js"></script>
<script src="../price-import.js"></script>
<script>
document.addEventListener('DOMContentLoaded', function () {
  window.EmaratPriceImport.mount({
    container: document.querySelector('.container'),
    storageKey: STORAGE_PRICES,
    getPrices: function () { return getPrices(); },
    savePrices: function (list) { savePrices(list); },
    accent: '...', accentFg: '...'
  });
});
</script>
```
کارت با `container.appendChild` به **انتهای** `.container` اضافه می‌شود و پیش‌فرض **بسته** است.

### API عمومی
`window.EmaratPriceImport.mount(opts)` + `window.EmaratPriceImport._internal` برای تست:
`normDate`, `parseNumber`, `detectColumns`, `extractRows`, `classify`, `unitMismatch`, `readWorkbook`, `lastSavedDate`.

### همگام‌سازی اندروید
assets وب‌اپ اندروید (`fund-automation-android/app/src/main/assets/webapp/`) فقط `gold4` و `gold5` را دارد.
پس فقط این‌ها لازم است همگام بمانند:
- `price-import.js`
- `vendor/jszip/jszip.min.js`
- `gold5/price.html`

### چک‌لیست پس از تغییر
1. `grep -c "price-import.js" <app>/price.html` باید ۱ باشد در ۶ اپ.
2. `grep -rnE '<(link|script)[^>]*(href|src)="https?://' --include=*.html .` → صفر.
3. `CACHE_NAME` در `sw.js` بامپ شود (الان `emarat-portal-v87`).
4. تست واقعی با Puppeteer/Chromium روی `file://` یا سرور محلی: آپلود فایل نمونه → پیش‌نمایش درست → ثبت → آپلود دوباره → همه 🟡 و دکمه غیرفعال.

### نتایج تست واقعی (۶ اپ)
| اپ | ستون تشخیص‌داده‌شده | ردیف جدید | آخرین قیمت |
|---|---|---|---|
| gold3 | `NAV ابطال` | ۱۱ | ۱۲٬۹۷۱ |
| gold5 | `NAV ابطال` | ۱۱ | ۱۲٬۹۷۱ |
| gold6 | `NAV ابطال` | ۱۱ | ۱۲٬۹۷۱ |
| gold7 | `NAV ابطال` | ۱۱ | ۱۲٬۹۷۱ |
| gold8 | `NAV ابطال` | ۱۱ | ۱۲٬۹۷۱ |
| gold9 | `قیمت ابطال واحد ممتاز` | ۱۱ | ۵۱٬۹۳۸ |

---

## 🔄 دکمهٔ «به‌روزرسانی» سراسری (refresh-button.js)

> ⚖️ **قانون اساسی الزام‌آور:** [قانون اساسی دکمهٔ «به‌روزرسانی»](#-قانون-اساسی-دکمهٔ-بهروزرسانی-سراسری-the-refresh-button-constitution) — هر اپ جدید **باید** این دکمه را داشته باشد و رفتارش دقیقاً همان استاندارد زیر باشد. این بخش فقط جزئیات پیاده‌سازی است.

### هدف
هر وقت سایت آپدیت شد، کاربر با **یک ضربه** نسخهٔ تازه را می‌گیرد؛ بدون رفتن به تنظیمات مرورگر و بدون پاک‌کردن داده‌ها.

### محل و ظاهر — «از زیر لبهٔ صفحه بیرون می‌آید»
- **پایین‌وسط**، `position: fixed` (با اسکرول جابه‌جا **نمی‌شود**)، `z-index: 2147483000`
- **پیش‌فرض کاملاً پنهان** است: `transform: translate3d(0, 110%, 0)` → دکمه دقیقاً زیر لبهٔ پایین viewport قرار می‌گیرد (نه نیمه‌پیدا).
- **حالت باز:** کلاس `.emr-rb.open` → `transform: translate3d(0,0,0)` با انیمیشن `.32s cubic-bezier(.22,.9,.3,1)`.
- متن دکمه شامل **شمارهٔ نسخهٔ کش** است (از `CACHE_NAME` در `sw.js` خوانده می‌شود): `🔄 به‌روزرسانی · v90`

### 🎯 چه زمانی بیرون می‌آید؟
فقط وقتی کاربر **در کف صفحه** است و **یک اسکرول اضافه به پایین** می‌زند:
- `wheel` با `deltaY > 0` → اگر ظرف اسکرول در کف باشد، شمارنده `bottomHits++`؛ با **۲ برخورد متوالی** دکمه باز می‌شود.
- `touchmove` → همان منطق با `dy = touchY - clientY > 0` (انگشت به بالا = اسکرول به پایین).
- اگر صفحه **اصلاً اسکرول ندارد** (کوتاه‌تر از viewport)، هر اسکرول رو به پایین دکمه را باز می‌کند.
- اسکرول رو به بالا (`deltaY < 0`) شمارنده را صفر می‌کند و دکمه را باز نمی‌کند.
- بعد از **۵ ثانیه** (`REVEAL_MS`) خودکار برمی‌گردد زیر لبه — مگر در حالت تأیید یا در حال به‌روزرسانی.

### 🖼️ صفحات iframe-محور (مثل `gold9/`)
**تلهٔ مهم:** `gold9/index.html` خودش اسکرول ندارد؛ همهٔ اسکرول داخل `iframe` (percent/calculator/price/growth) رخ می‌دهد و رویداد `wheel` به پنجرهٔ والد نمی‌رسد.
**درمان:** `bindFrames()` یک هوک کوچک داخل هر `iframe` **هم‌دامنه** تزریق می‌کند (`window.__emrRbHook`) که همان منطق «۲ اسکرول اضافه در کف» را اجرا و با `parent.postMessage({__emrRb:1}, '*')` به والد خبر می‌دهد. والد با `message` listener دکمه را باز می‌کند.
- تزریق در سه زمان انجام می‌شود: بلافاصله، ۱٫۲ ثانیه و ۳ ثانیه بعد + یک `setInterval` هر ۴ ثانیه (چون تب‌ها با `display` عوض می‌شوند و iframe تازه لود می‌شود).
- iframeهای **cross-origin** بی‌صدا رد می‌شوند (`try/catch`) — دکمه آن‌جا فقط با اسکرول خود صفحه کار می‌کند.

### جریان دو مرحله‌ای (ضد کلیک اتفاقی)
1. کلیک اول → `⚠️ مطمئنی؟ دوباره بزن` (۳٫۵ ثانیه مهلت، بعد خودکار لغو)
2. کلیک دوم → پاک‌سازی کش + `unregister` سرویس‌ورکر + `location.replace` با پارامتر `_r=<timestamp>`

### رفتار آفلاین
اگر `navigator.onLine === false` باشد، به‌جای رفرش، پیام `📡 اینترنت قطع است` می‌دهد و کش را پاک **نمی‌کند** (تا کاربر صفحه سفید نبیند).

### 🚨 قاعدهٔ حیاتی: داده‌ها دست‌نخورده می‌مانند
فقط `caches` و `ServiceWorkerRegistration` پاک می‌شوند. **`localStorage`، `IndexedDB`، کوکی و `cloud-sync` هیچ تغییری نمی‌کنند.**
تست واقعی: `localStorage.__probe = 'kept-value'` قبل از رفرش ست شد و بعد از رفرش هم `kept-value` بود ✅

### جلوگیری از تداخل (auto-lift)
اگر دکمه روی یک کنترل بایندد (نوار تایپ چت `#chatInput`، دکمهٔ پایین صفحه و…) بیفتد، کلاس `.emr-rb.lifted` می‌گیرد و ۷۴px بالا می‌رود.
سلکتور کنترل‌ها: `textarea, input, button, select, [contenteditable="true"]` — عناصر کوچک‌تر از ۲۴×۱۶ و نامرئی نادیده گرفته می‌شوند.
زمان‌بندی بررسی: ۶۰ms، ۹۰۰ms، ۲۴۰۰ms بعد از mount + روی `resize`/`orientationchange`/`transitionend` (با debounce ۱۲۰ms).

### نصب در هر صفحه
یک خط قبل از `</body>`:
```html
<script src="../refresh-button.js"></script>   <!-- صفحات زیرپوشه -->
<script src="refresh-button.js"></script>      <!-- index.html ریشه -->
```

### 🐛 دام بزرگ: `</body>` داخل template literal
در `monitor/index.html` و `family/index.html` تابعی وجود دارد که **یک HTML کامل می‌سازد** (سند بانکی / نقشهٔ ذهنی) و آن را در `Blob` می‌ریزد. آن HTML هم `</body>` دارد!
تزریق سادهٔ `s.replace('</body>', ...)` در **اولین** occurrence، اسکریپت را داخل رشتهٔ JS می‌انداخت → `Unexpected end of input` و **دکمه اصلاً mount نمی‌شد**.
**درمان:** همیشه از `s.rfind('</body>')` (آخرین occurrence) استفاده کن، یا بهتر: قبل از `</html>` انتهایی.
**درس:** هر «تزریق اسکریپت» سراسری باید با `rfind` انجام شود، نه `replace` ساده.

### داخل iframe غیرفعال است
`if (window.top !== window.self) return;` — چون پوستهٔ تب‌ها (`goldN/index.html`) خودش دکمه را دارد و دکمهٔ تکراری داخل iframe هم بی‌فایده و هم شلوغ است.
تأییدشده با تست: در هر ۳۵ صفحه، `count === 1` و `inIframe === false`.

### پوشش (۳۵ صفحه، تست‌شده)
`index.html` (پورتال) · `gold`..`gold9` (همهٔ زیرصفحه‌ها) · `gym` · `monitor` · `monthly-deposit` · `profit-calculator` (۴ صفحه) · `html-viewer` (۳ صفحه) · `ai-chat` · `simple-chat` · `clipboard` · `daily-report` · `detective` · `family` · `funds` · `image-enhancer` · `jules-agent` · `jules-bot` · `liquidity` · `peace` · `restricted` · `skincare` · `sync` · `tabdeal` · `vault` · `yandex` · `mockup`

### همگام‌سازی اندروید
- `fund-automation-android/app/src/main/assets/webapp/refresh-button.js`
- `restricted/android/app/src/main/assets/refresh-button.js`
- `restricted/android/app/src/main/assets/restricted/index.html` (کپی `restricted/index.html`)

### چک‌لیست پس از تغییر
1. `grep -c "refresh-button.js" <page>` → دقیقاً **۱** در هر صفحه.
2. تزریق با `rfind('</body>')` — نه `replace`.
3. `CACHE_NAME` بامپ شود (الان `emarat-portal-v90`) — تا خود دکمه هم تازه بیاید.
4. تست Puppeteer: `count===1`، `inIframe===false`، `opacity==='0.2'`، هاور → `opacity==='1'`، کلیک اول → `confirm`، کلیک دوم → `_r=` در URL و `localStorage` سالم.
5. تست تداخل: در `ai-chat` و `simple-chat`، `overlap` باید `false` باشد.

---

## 👣 اپ «ردپای من» — پایش زمان و تعداد باز شدن اپ‌ها (`usage/`)

### هویت
- **نام:** «ردپای من» | `<title>`: `ردپای من · آمار استفاده` | **پوشه:** `usage/`
- **آیکون:** ساعت طلایی + سه ستون فیروزه‌ای صعودی روی پس‌زمینهٔ سبز-آبی تیره (ساخته‌شده با Pillow، بدون متن).
- **کلید ذخیره‌سازی:** `emarat_usage_stats` (در `localStorage` مشترک همهٔ اپ‌ها چون یک origin هستند).

### 🧩 معماری: یک اسکریپت مشترک + یک صفحهٔ نمایش
| فایل | نقش |
|---|---|
| `usage-tracker.js` (ریشه) | شمارش زمان/باز شدن. در **۷۰ صفحه** با یک تگ تزریق شده. |
| `usage/index.html` | فقط **می‌خواند** و نمایش می‌دهد. هیچ‌وقت آمار نمی‌نویسد (جز بازیابی/پاک‌سازی دستی). |

**تزریق استاندارد:** `<script src="../usage-tracker.js" data-app="gold9"></script>` — در ریشه `src="usage-tracker.js"` بدون `../`.
**تزریق با `rfind('</body>')`** انجام می‌شود، نه `replace` (تلهٔ تکرار تگ).

### 📊 مدل داده: جمع روزانه، نه رکورد رکورد
```json
{ "gold9": { "2026-11-19": { "ms": 1820000, "opens": 4 } } }
```
اگر هر باز/بسته جداگانه ذخیره می‌شد، پس از چند ماه هزاران رکورد و فایل بکاپ چند مگابایتی می‌شد. جمع روزانه حجم را ثابت نگه می‌دارد.

### ⏱️ قواعد شمارش
- **آستانهٔ ۳ ثانیه:** بازدید کوتاه‌تر از `MIN_MS = 3000` **زمان** اضافه نمی‌کند، ولی **«باز شدن» همیشه** ثبت می‌شود.
- **Heartbeat هر ۱۵ ثانیه** + `flush` روی `visibilitychange`/`pagehide`/`beforeunload` تا بستن ناگهانی زمان را گم نکند.
- **`sessionStorage` برای جلوگیری از شمارش دوباره:** `cloud-sync.js` هنگام بازیابی داده `location.reload()` می‌زند؛ بدون این محافظ هر بازدید **دو بار** شمرده می‌شد. کلید: `emr_usage_open_<app>` با پنجرهٔ ۸ ثانیه.
- **داخل `iframe` غیرفعال است** (`window.top !== window.self`) — وگرنه هر تب داخلی gold9 یک باز شدن اضافه می‌ساخت.

### 🚫 استثنای مهم در `cloud-sync.js`
`cloud-sync.js` **همهٔ** کلیدهای `localStorage` را به MantleDB می‌فرستد/بازیابی می‌کند. آمار استفاده از هر دو مسیر **مستثنی** شد (`emarat_usage_stats*` و `emr_usage_*`):
- در `pushToCloud` → `continue` می‌شود (حجم ابر بی‌دلیل بزرگ نمی‌شود).
- در `pullFromCloud` → `return` می‌شود (نسخهٔ کهنهٔ ابری آمار تازه‌تر محلی را بازنویسی نمی‌کند).
**بکاپ این آمار فقط از مسیر گیت‌هاب انجام می‌شود.**

### ☁️ بکاپ گیت‌هاب (ادغام دوطرفه + فاصلهٔ زمانی)
- فایل پیش‌فرض: `usage/usage_backup.json` (قابل تغییر در ⚙️).
- کلیدها همان استاندارد پروژه: `github_backup_token/repo/branch/filepath` — **هرگز hardcode نمی‌شود**.
- **ادغام بر اساس `Math.max`** برای هر روز: نسخهٔ بزرگ‌تر برنده است، روزهای غایب حفظ می‌شوند. فایل نامعتبر داده را نابود نمی‌کند.
- **`MIN_GAP_MS = 10 دقیقه`** با کلید `emarat_usage_last_upload`: بدون این، هر بازدید یک کامیت تازه می‌ساخت و مخزن پر می‌شد.
- دکمهٔ «☁️ بکاپ فوری» فاصله را دور می‌زند.

### 🎨 UI
- ۴ کارت خلاصه (زمان، تعداد باز شدن، پرکاربردترین، میانگین هر بار) + نمودار Canvas ۷ روزه + فهرست اپ‌ها با نوار نسبت.
- فیلتر بازه: امروز / ۷ روز / ۳۰ روز / همه.
- پاک‌سازی **دومرحله‌ای** (`.armed` + تایمر ۴ ثانیه) — بدون `confirm()` مرورگر.
- کنتراست همهٔ ۲۰ سلکتور سنجیده شد: **کمترین ۷.۳۵** (حد AA = ۴.۵).

### 🔌 اتصال اکوسیستم
| مسیر | وضعیت |
|---|---|
| پورتال `index.html` → `{id:'usage', title:'ردپای من', icon:'usage/icon-192.png'}` | ✅ |
| `sw.js` → `CACHE_NAME` = `emarat-portal-v89` + ۹ فایل usage + `usage-tracker.js` + `refresh-button.js` + `price-import.js` | ✅ |
| آینه در `fund-automation-android/.../assets/webapp/` | ✅ |

### ✅ چک‌لیست تست
1. `grep -c "usage-tracker.js" <page>` → دقیقاً **۱** در هر ۷۰ صفحه.
2. باز کردن `gold9` ۵ ثانیه → در آمار `ms ≈ 5000` و `opens: 1` (نه ۲، با وجود رفرش خودکار cloud-sync).
3. بازدید < ۳ ثانیه → `ms` اضافه نمی‌شود ولی `opens` +۱.
4. تب جدید → `opens` +۱ (sessionStorage تازه است).
5. آفلاین واقعی: سرور را خاموش کن، رفرش کن → عنوان و نمودار و آیکون می‌آیند.
6. `cloud-sync` نباید `emarat_usage_stats` را در ابر ذخیره/بازیابی کند.

---

## 🌳 شجره‌نامه خانوادگی عمارت — چهار نمای رابط کاربری (`family/`)

### هویت
- **فایل:** `family/index.html` (تک‌فایل، ~۱۲۱KB → ~۱۳۰KB) | **پوشه:** `family/`
- **کلیدهای ذخیره‌سازی:** `emarat_family_tree` (اعضا)، `emarat_family_focused`، و **`emarat_family_theme`** (نما).

### 🎨 سیستم چهار نما (Themes)
| نما | کلید | پیش‌فرض | حس |
|---|---|---|---|
| گلستان | `garden` | ✅ | باغ ایرانی، سبز/طلایی، روشن |
| شب زمرد | `emerald` | — | تیرهٔ لوکس، زمرد درخشان |
| مینیمال | `minimal` | — | روشن/تخت، بیشترین خوانایی |
| طومار | `scroll` | — | کاغذ کهنه، قاب‌های اصیل |

- پیاده‌سازی: `html[data-theme="..."]` + توکن‌های CSS در `:root` هر نما. تابع‌ها: `applyTheme(key)` / `initTheme()`.
- سوییچر: دکمهٔ شناور `.theme-fab` (🎨، `top:64px; left:15px`) + پنل `.theme-panel`. کلیک بیرون پنل آن را می‌بندد.
- **قانون:** هر رنگ جدید باید توکن باشد، نه هاردکد. رنگ خطوط SVG درخت از `--line-color`/`--line-alt` می‌آید (کلاس‌های `.vine`/`.marriage-line`/`.leaf`)، پس تعویض نما **بدون رسم دوباره** انجام می‌شود.

### 🔤 فونت آفلاین
- `vendor/vazirmatn/fonts.css` + ۵ فایل `woff2` (Vazirmatn 400/500/700 + Noto Naskh Arabic 400/700).
- **بدون CDN** — طبق «قانون کارکرد آفلاین واقعی». فایل‌ها در `ASSETS` فایل `sw.js` هستند.
- نمای «طومار» از `Naskh` برای تیترها استفاده می‌کند (`--font-head`).

### ⚡ کارایی پن/زوم (اندازه‌گیری‌شده، نه حدس)
- **قبل:** ۶۶۲ms | **بعد:** ۳۳۸ms — کاهش ~۴۹٪ (`TaskDuration` با CPU throttling ۶×، میانهٔ ۵ اجرا، ۱۲۰ حرکت درگ).
- سه تغییر مؤثر: (۱) نوشتن `transform` در یک `requestAnimationFrame` (`pendingTransform`/`flushTransform`)، (۲) حذف `flushTransform()` از `getRelativeCoords()` (layout thrash)، (۳) `contain: layout paint` روی بوم.
- انیمیشن بی‌نهایت `box-shadow` حذف و با انیمیشن `opacity` روی شبه‌عنصر جایگزین شد؛ `backdrop-filter` از کارت‌های کدر حذف شد.
- **تله:** هر `flushTransform()` که داخل یک حلقهٔ اندازه‌گیری صدا زده شود، هر بار `getBoundingClientRect` را باطل می‌کند → layout thrash. اندازه‌گیری‌ها را اول جمع کن، بعد یک‌بار بنویس.

### ⚠️ کنتراست — اندازه‌گیری اجباری
- ابزار: Puppeteer + محاسبهٔ WCAG روی زنجیرهٔ واقعی `backgroundColor` والدها (نه حدس).
- **سه ایراد واقعی که پیدا شد:**
  | مورد | قبل | بعد |
  |---|---|---|
  | متن دکمهٔ اصلی در «شب زمرد» | **۱.۹۲** (سفید روی سبز روشن) | ۹.۶۵ (توکن `--on-primary`) |
  | رنگ متوفی (هاردکد `#777`) | ۳.۵۲ | ۵.۱۹ (حذف رنگ، فقط `opacity:0.75`) |
  | `--text-muted` مینیمال (`#7C7C76`) | ۴.۲۰ | ۵.۳۶ (`#6B6B65`) |
- **قانون:** هر تم تیره/روشن باید توکن `--on-primary` داشته باشد؛ `color: #fff` روی `background: var(--primary-green)` در تم‌های روشن می‌شکند.

### 🐛 برخورد کنترل‌ها
- دکمهٔ 🎨 اول وسط-بالا بود و روی استک دکمه‌های بالا-راست می‌افتاد؛ به `left:15px; top:64px` منتقل شد.
- `.zoom-controls` از `bottom:20px` به `bottom:112px` رفت (روی نوار پایین می‌افتاد — باگ از قبل موجود).
- **تست:** با Puppeteer جعبه‌های `.theme-fab`/`.top-right`/`.top-left`/`.bottom-controls`/`.zoom-controls` را بگیر و برخورد را چک کن؛ باید `collisions: []` باشد.

### ✅ چک‌لیست پس از تغییر
1. `python3 scripts/check-refresh-button.py` → پاس.
2. `grep -rnE '<(link|script)[^>]*(href|src)="https?://(cdnjs|fonts\.googleapis|fonts\.gstatic|unpkg|jsdelivr)' --include=*.html .` → **صفر**.
3. `grep -c "refresh-button.js" family/index.html` → **۱**.
4. کنتراست همهٔ ۴ نما ≥ ۴.۵ (اندازه‌گیری، نه حدس).
5. آفلاین واقعی: از **پورتال** باز کن (سرویس‌ورکر فقط از `/sw.js` ریشه ثبت می‌شود)، بعد `setOfflineMode(true)` و رفرش → کارت‌ها + فونت باید بیایند.
6. `CACHE_NAME` بامپ شود (الان `emarat-portal-v93`).

---

## 🧪 آزمایشگاه رابط کاربری شجره‌نامه (`family-lab/index.html`)

### هدف
صفحهٔ مستقل برای بررسی چهار چیدمان متفاوت شجره‌نامه **و** ویرایش کامل داده — بدون دست‌زدن به اپ اصلی `family/index.html`.

### چهار نما (منطق متفاوت، نه فقط رنگ)
| نما | ساختار | تعامل |
|---|---|---|
| نسل‌ها (`gen`) | ردیف عمودی نسل + نوار افقی هر نسل | کشیدن افقی هر ردیف · لمس → پنجرهٔ پایین |
| پرونده (`deck`) | یک‌نفره تمام‌صفحه + تب | تب اطلاعات/خویشاوندان/خط زمان |
| جدول (`table`) | آمار + جست‌وجو + مرتب‌سازی | فیلتر زنده/مرحوم · مرتب‌سازی چرخشی |
| شعاعی (`radial`) | مدارهای SVG + گره | لمس گره = مرکز جدید |

### 🚨 درس گران‌بها ۱ — قالب تاریخ
اپ اصلی `family/index.html` تاریخ‌ها را **رشتهٔ** `"1352/2/18"` ذخیره می‌کند (`${y}/${m}/${d}`)، **نه** شیء `{y,m,d}`.
نسخهٔ اول آزمایشگاه شیء می‌خواند → با دادهٔ واقعی کاربر **همهٔ سال‌ها «—»** می‌شد.
تست با دادهٔ نمونهٔ شیءمحور این را **نگرفت**؛ فقط تست با دادهٔ واقعی رشته‌ای لو داد.

**قانون:** هر کدی که با `localStorage` اپ دیگری کار می‌کند، باید **دقیقاً** قالب نوشتن آن اپ را از کد `saveData` بخواند، نه از کامنت یا حدس.
راه‌حل: `normDate()` هر دو قالب را می‌پذیرد و هنگام نوشتن **همیشه رشته** می‌نویسد.

### 🚨 درس گران‌بها ۲ — ترتیب پاک‌کردن state
```javascript
// غلط:
closeEditor();          // editingId = null
focusId = editingId ... // همیشه null → فوکوس به نفر اول می‌پرد
// درست:
const keepFocus = editingId;
closeEditor();
focusId = keepFocus && M[keepFocus] ? keepFocus : ids[0];
```
نتیجهٔ باگ: بعد از ویرایش، کاربر یک‌دفعه آدم دیگری می‌دید و **پیوند خویشاوندی روی عضو اشتباه** ثبت می‌شد.

### 🚨 درس گران‌بها ۳ — تست باید حالت را از DOM بخواند، نه از فرض
یک «باگ» گزارش شد که باگ نبود: تست فرض کرده بود فوکوس روی «علی» است، ولی روی «مظفر» (ریشه) بود. پیوند درست انجام شده بود.
**قانون:** قبل از هر ادعای باگ، مقدار واقعی را از `document.querySelector('.deck-name').textContent` بخوانید.

### 🔒 لایهٔ نوشتن امن
- `snapshot()` **پیش از هر نوشتن** یک نسخه در `emarat_family_lab_backup` می‌گذارد (۸ نسخهٔ آخر، هر کدام `{at, label, bytes, data}`).
- `persistTree()` = snapshot → `localStorage.setItem` → `EmaratCloudSync.push()` (در صورت وجود).
- حذف عضو: ارجاع‌هایش از `parents`/`spouses`/`children` **همهٔ** اعضا پاک می‌شود.
- پیوند دوطرفه: `children` ⇄ `parents` و `spouses` ⇄ `spouses` هر دو طرف به‌روز می‌شوند.

### 🎯 اندازهٔ لمس
اولین نسخه ۹ دکمهٔ زیر ۳۶px داشت (سخت لمس روی گوشی). استاندارد اعمال‌شده: **حداقل ۴۴px** برای هر کنترل تعاملی.
بازرس: `check_ed.js` (پروژه‌ای در `/tmp/uibuild`) تعداد `smallTaps` را می‌شمارد.

### ✅ چک‌لیست تست این صفحه
1. با دادهٔ **رشته‌ای** (فرمت اپ اصلی) seed کنید — نه شیء.
2. افزودن: نام + تاریخ → در `localStorage` با `birthDate` رشته‌ای و `spousesCount`/`childrenCount` ذخیره شود.
3. ویرایش: نام و تاریخ **حفظ** شوند، فقط فیلد تغییر‌یافته عوض شود.
4. پیوند فرزند: `parent.children` شامل فرزند **و** `child.parents` شامل والد باشد.
5. حذف: عضو برود **و** ارجاعش از بقیه پاک شود.
6. ذخیرهٔ بی‌نام: رد شود و فرم باز بماند.
7. `emarat_family_lab_backup` حداقل یک snapshot داشته باشد.
8. صفر خطای کنسول (آیکون `favicon` هم ست شده تا ۴۰۴ نباشد).

### 🔌 اتصال
- پورتال `index.html` → `{ id: 'family-lab', title: 'آزمایشگاه رابط کاربری' }`
- `sw.js` → در `ASSETS` + `CACHE_NAME` (الان `emarat-portal-v95`)
- `usage-tracker.js` با `data-app="family-lab"`
- `refresh-button.js` یک بار قبل از `</body>`
- شاخهٔ کار: `Y-5` → merge در `main`

### 🌳 دادهٔ نمونهٔ پنج‌نسلی (۴۲ نفر)
`DEMO` در `family-lab/index.html` یک خاندان واقعی‌نماست: **۱۰ / ۸ / ۱۴ / ۸ / ۲** نفر در ۵ نسل، ۳۷ زنده و ۵ مرحوم، همه با شغل، شهر، تاریخ شمسی **رشته‌ای** و زندگی‌نامه.
شناسه‌ها معنادارند: `g*` ریشه، `p*` والدین/عمو/خاله، `m*` نسل خود، `s*` همسران، `c*` نوه‌ها، `n*` نتیجه‌ها، `u*` شاخهٔ عموی بزرگ.

### 🚨 درس گران‌بها ۴ — از‌دست‌رفتن داده در حالت نمونه
`readRawTree()` مستقیم `localStorage` را می‌خواند. در حالت «دادهٔ نمونه» آنجا **خالی** است، پس `{}` برمی‌گشت و ذخیره یعنی **پاک‌شدن ۴۱ نفر**.
**درمان:** `currentTree()` — اگر `source === 'demo'` از مجموعهٔ درون‌حافظه کپی می‌گیرد. `persistTree()` هم در همین حالت فقط `M` را به‌روز می‌کند و `localStorage` را دست نمی‌زند.
**قانون:** هر مسیر نوشتن باید بداند داده از کجا آمده؛ «خالی» با «نمونه» یکی نیست.

### 🚨 درس گران‌بها ۵ — عمق نسل با والدِ ثبت‌نشده
عمق فقط از `parents` محاسبه می‌شد. همسرانی که به خاندان وارد شده‌اند و عموزاده‌های ناقص والد ثبت‌نشده دارند → همه `depth = 0` → **۱۸ نفر در ردیف «ریشه»**.
**درمان:** سه‌مرحله‌ای — (۱) عمق از والد، (۲) اگر والد نبود از **همسر**، (۳) اگر آن هم نبود از **فرزندان** (`min(kids) - 1`). با ۶ گذر تا همگرایی.
**درس:** درخت خانوادگی همیشه کامل نیست؛ الگوریتم چیدمان باید با دادهٔ ناقص هم آبرومند باشد.

### 🌳 نمای درختی دوطرفه (تب پنجم `tree`)

**هدف:** سمت پدر و سمت مادر در **دو پنل مستقل** رسم شوند، با تشخیص خودکار نسبت فارسی و نمایش ازدواج بین دو خانواده.

#### توابع کلیدی
| تابع | کار |
|---|---|
| `ancestorSet(id, maxUp=8)` | همهٔ نیاکان یک نفر (پیمایش صرفاً رو به بالا) |
| `sideOf(id, root, seen)` | تعلق به `'p'` / `'m'` / `'self'` |
| `kinshipOf(id, root)` | عنوان فارسی نسبت (دو گذر: اول نسب، بعد سبب) |
| `renderTree()` | چیدمان + SVG + تشخیص ازدواج بین دو سمت |

#### 🚨 درس ۶ — `sideOf` با BFS دوسویه همه را در یک پنل می‌ریخت
نسخهٔ اول برای یافتن «کدام سمت» یک BFS روی `parents + spouses` می‌زد. همسران و خواهر/برادرها هیچ‌وقت به والد روت نمی‌رسیدند → همه `'p'` می‌شدند و پنل مادر **خالی** می‌ماند.
**درمان:** `ancestorSet` صرفاً رو به بالا + مقایسهٔ مجموعهٔ نیاکان با نیاکانِ پدر و مادر. برای کسانی که **هیچ** والد ثبت‌شده ندارند (همسرانی که وارد خاندان شده‌اند، عموزاده‌های ناقص)، سمت از **همسر** و بعد از **فرزند** ارث می‌رسد.
**درس:** درخت خانوادگی همیشه ناقص است؛ هر الگوریتم سمت/نسل باید یک مسیر «ارث‌بری از خویشاوند نزدیک‌تر» داشته باشد.

#### 🚨 درس ۷ — عمو/عمه/دایی/خاله «خواهر/برادر» خوانده می‌شدند
شرط خواهر/برادر این بود: `rParents.some(pa => shareParent(id, pa))` — یعنی «آیا این نفر با **پدرِ من** والد مشترک دارد؟». عمو دقیقاً همین ویژگی را دارد (هر دو در پدربزرگ مشترک‌اند) → پس **همهٔ عمو/عمه/دایی/خاله** «برادر/خواهر» می‌شدند.
**درمان:** `shareParent(id, root)` — مقایسه باید با **خودِ روت** باشد، نه با والدِ روت.
**درس:** در گراف خویشاوندی، «والد مشترک با والدِ من» = عمو، و «والد مشترک با من» = خواهر/برادر. یک سطح اختلاف، یک نسبت کاملاً متفاوت.

#### 🚨 درس ۸ — نسبت سببی نباید بر نسبی اولویت داشته باشد
مردی که هم **دایی** بود و هم با **عمه** ازدواج کرده بود، «شوهرِ عمه» نمایش داده می‌شد؛ چون حلقهٔ همسرانِ خویشاوندان **قبل** از حلقهٔ عمو/دایی اجرا می‌شد.
**درمان:** `kinshipOf` به دو بخش صریح تقسیم شد: `/* 1. blood */` و `/* 2. marriage-in */`. همهٔ نسبت‌های خونی اول، بعد نسبت‌های سببی.
**درس:** ترتیب بررسی‌ها در تابع تشخیص نسبت، بخشی از منطق است نه جزئیات پیاده‌سازی.

#### 📐 چیدمان
- ردیف‌ها: `depth - depth[root]` محدود به `[-2, +2]` (جد → والد → خود → فرزند → نوه).
- ستون‌ها: هر پنل به‌اندازهٔ پرجمعیت‌ترین ردیفش عرض می‌گیرد.
- **روت در شکاف میان دو پنل** (`GAP = COL * 1.5`) قرار می‌گیرد تا هرگز روی کارتی نیفتد.
- ارتفاع بوم از `usedRows` واقعی حساب می‌شود، نه از تعداد کل ردیف‌ها (وگرنه ~۷۵px فضای خالی می‌ماند).

#### ✅ تست
```javascript
// ۱) صفر همپوشانی
rects.reduce(...) // باید 0 باشد
// ۲) دو پنل
[...document.querySelectorAll('.side-badge')].length === 2
// ۳) عنوان‌های درست روی دادهٔ نمونه
omo:'عمو' · amme:'عمه' · daii:'دایی' · khale:'خاله' · cousin:'پسرعمو'
// ۴) ازدواج بین دو سمت
document.querySelector('.marriage-note').innerText.includes('عمه') && includes('دایی')
```

#### 📦 دادهٔ نمونه (۴۵ نفر، ۵ نسل: ۱۲/۷/۱۰/۱۰/۶)
شامل **۳ ازدواج بین دو سمت**: پدر×مادر، **عمه×دایی** (فرزند: مهدی)، پسرعمو×دختردایی.
`CACHE_NAME` = `emarat-portal-v97`.

#### ⚠️ سقف کپشن تلگرام
`sendPhoto` حداکثر **۱۰۲۴ کاراکتر** کپشن می‌پذیرد. پیام بلندتر → `Bad Request: message caption is too long`. متن بلند را در `sendMessage` جدا بفرست یا کپشن را کوتاه کن.

---

## 🎨 شش مدل رسم درختی (`tree-samples/`)

### ساختار
| فایل | نقش |
|---|---|
| `tree-samples/shared.js` | دادهٔ نمونه (۴۵ نفر) + `esc`/`initial`/`yearOf`/`isDead` + `ancestorSet`/`sideOf`/`kinshipOf` + `computeDepth` |
| `tree-samples/m1.html` … `m6.html` | شش چیدمان مستقل، هر کدام فقط منطق چیدمان خودش را دارد |

**قانون:** منطق نسب **یک منبع حقیقت** دارد (`shared.js`). اگر نسب اشتباه بود، فقط همان‌جا اصلاح شود — نه در شش فایل.

### شش چیدمان
| # | نام | منطق | پهنا×ارتفاع |
|---|---|---|---|
| ۱ | ستون‌های نسل | ردیف نسلی، قاب رنگی خانواده | ۱۲۲۸×۷۲۰ |
| ۲ | دو بال آینه‌ای | روت روی ستون مرکزی، خانواده‌ها دو طرف | ۲۱۶۸×۶۷۸ |
| ۳ | شجره‌نامهٔ کلاسیک | جعبهٔ باریک افقی + خطوط پررنگ | ۱۹۱۴×**۴۲۰** |
| ۴ | کارت‌های پشته‌ای | هر نسل یک سکو با کارت برجسته | ۱۴۸۰×۷۶۰ |
| ۵ | خوشه‌های خانواده | جزیرهٔ رنگی جدا برای هر خانواده | ۲۵۳۴×۷۱۰ |
| ۶ | نقشهٔ عمودی | پدری/مادری دو طرف + خطوط ضخیم | **۱۳۲۲**×۷۴۲ |

### 🚨 درس گران‌بها ۹ — `element.screenshot()` با بوم بزرگ‌تر از ویوپورت
`await (await p.$('#cv')).screenshot({path})` روی بومی به عرض ۲۴۵۶px و ویوپورتی به عرض ۳۹۰px، **فقط گوشهٔ بالا-چپ** را می‌گیرد؛ بقیهٔ تصویر خالی می‌ماند و **هیچ خطایی هم نمی‌دهد**.
مدرک: تصویر ۳۶۸۴×۲۱۶۰ بود ولی ۹۱٪ پیکسل‌ها پس‌زمینه و محتوا فقط در `bbox (0,24,378,843)`.

**درمان (سه‌گانه، هر سه لازم است):**
```javascript
const dim = await p.evaluate(()=>{ const cv=document.getElementById('cv');
  return {w:Math.ceil(parseFloat(cv.style.width)), h:Math.ceil(parseFloat(cv.style.height))}; });
await p.setViewport({width:dim.w+8, height:dim.h+8, deviceScaleFactor:2});
await p.evaluate(()=>{ const w=document.querySelector('.wrap');
  w.style.overflow='visible'; w.style.width='auto'; w.style.padding='0';
  document.body.style.overflow='hidden'; window.scrollTo(0,0); });
```
**درس:** همیشه **قبل از** عکس گرفتن، ویوپورت را به اندازهٔ عنصر بزرگ کنید. `fullPage:true` هم کمک نمی‌کند چون عنصر داخل `overflow-x:auto` است.

**بازرس:** نسبت پیکسل‌های «جوهر» به کل تصویر. اگر < ۵٪ بود، عکس ناقص است.
```python
bg = px[2,2]; ink = sum(1 for ... if dist(p,bg) > 25) / total
```

### 🚨 درس گران‌بها ۱۰ — روت باید ردیف اختصاصی داشته باشد
در m1 و m6 ابتدا روت با `+RH*0.9` و `+RH*0.62` به ردیف نسلی‌اش چسبانده شد → **۴ و ۲ همپوشانی**. روت روی هم‌نسل‌هایش می‌افتاد.
**درمان:** روت در **ردیف آخر مخصوص خودش** (`46 + gKeys.length * RH`) و ارتفاع بوم یک ردیف بیشتر.
**درس:** عنصری که «همه را به هم وصل می‌کند» نباید در شبکهٔ ردیف‌ها جای بگیرد؛ ردیف خودش را لازم دارد.

### ⚠️ سقف‌های تلگرام
| مورد | سقف |
|---|---|
| `sendPhoto` — کپشن | ۱۰۲۴ کاراکتر |
| `sendPhoto` — ابعاد | ۲۵۶۰px ضلع بزرگ‌تر (بیشتر → فشرده/رد) |
| `sendDocument` — کپشن | ۱۰۲۴ کاراکتر |
| `sendDocument` — حجم | ۵۰MB (HTTP API) |
| `sendMessage` — متن | ۴۰۹۶ کاراکتر |

برای تصویر بزرگ/دقیق از `sendDocument` استفاده کن (بدون فشرده‌سازی) — `sendPhoto` تصویر را مچاله می‌کند.

### ✅ چک‌لیست هر مدل جدید
1. `node --check` روی JS استخراج‌شده.
2. ۴۵ گره رندر شوند (`document.querySelectorAll('.nd').length === 45`).
3. صفر همپوشانی (مقایسهٔ `getBoundingClientRect` جفتی).
4. صفر گرهٔ بیرون بوم.
5. صفر متن بریده (`scrollWidth > clientWidth`).
6. صفر خطای کنسول.
7. عکس با ویوپورت هم‌اندازه — و بازرسی «جوهر٪».

---

## 🛡️ محافظ ذخیره‌سازی و رفع باگ «چهار ماه عقب رفتن داده» (storage-guard.js)

### علائم
دادهٔ اپ‌های درصد (gold..gold9) بی‌دلیل به چند ماه قبل برمی‌گشت — معمولاً بعد از یک
به‌روزرسانی، ساخت اپ جدید، یا باز کردن سایت روی دستگاه دیگر.

### سه ریشهٔ واقعی که با هم این باگ را می‌ساختند

| # | ریشه | چرا خطرناک بود |
|---|---|---|
| ۱ | `localStorage` تقریباً پر بود: **۹٫۸۴ از ۹٫۹۲ مگابایت** | `setItem` استثنای `QuotaExceededError` می‌داد، گرفته نمی‌شد، و چون `saveData` چند `setItem` جدا داشت، بعضی کلیدها ذخیره می‌شدند و بعضی نه → داده نیمه‌کاره |
| ۲ | `cloud-sync.js` در `pullFromCloud` هرگاه `cloudBackup.timestamp > localTimestamp` بود، **همهٔ** کلیدها را با نسخهٔ ابری بازنویسی می‌کرد | نبودِ یا کهنه بودن `emarat_last_modified` کافی بود تا نسخهٔ کهنهٔ ابری روی دادهٔ تازهٔ گوشی بنشیند |
| ۳ | اپ `gold` از کلیدهای **بی‌پسوند** استفاده می‌کرد (`percents`, `trash`, `goal`, ...) | روی `om2025p.github.io` که یک origin مشترک است، با هر اپ دیگری تصادم می‌کرد |

### یافتهٔ مهم دربارهٔ مصرف حافظه
از ۹٫۸۴ مگابایت مصرف‌شده، **۸٫۹۷ مگابایت مال کلیدهای «بیگانه»** بود:

```
symbolsCache           2.30 MB
navAnalysisDatasets    2.29 MB
navChartListDatasets   1.97 MB
marjan_images_v1       1.38 MB
navAnalysisData        0.27 MB
```

این کلیدها **در هیچ‌جای این مخزن و در هیچ‌کدام از ۱۰۸۹ کامیت تاریخچه نیستند**
(با `git log -S` هم بررسی شد). یعنی از اپ دیگری روی همان دامنهٔ `github.io` آمده‌اند.
اپ‌های درصد این مخزن فقط **۰٫۸۷ مگابایت** مصرف می‌کنند. تا وقتی آن اپ‌ها آن کلیدها را
نگه می‌دارند، فضا برای ذخیرهٔ درصدها تنگ می‌ماند — ولی با محافظ جدید، ذخیرهٔ درصد
**هرگز بی‌صدا گم نمی‌شود**.

### راه‌حل پیاده‌شده — `storage-guard.js` (ریشهٔ مخزن)

```javascript
EmaratStorage.safeSet(key, value)              // نوشتن یک کلید + پیام فارسی در صورت شکست
EmaratStorage.safeSetBatch({k1:v1, k2:v2})     // نوشتن اتمی: یا همه، یا هیچ (با rollback)
EmaratStorage.migrate(oldKey, newKey)          // مهاجرت امن؛ مقصد پر را بازنویسی نمی‌کند
EmaratStorage.migrateAll([[old,new], ...])
EmaratStorage.health()                         // {usedMB, quotaMB, percent, critical, biggest}
```

- **`safeSetBatch` اتمی است:** پیش از نوشتن، مقادیر قبلی را نگه می‌دارد؛ اگر یکی شکست
  خورد، نوشته‌های قبلی را برمی‌گرداند تا داده هرگز نیمه‌کاره نماند.
- **پیام فارسی با عدد واقعی:** «⚠️ حافظهٔ مرورگر پر است — این تغییر ذخیره نشد · مصرف فعلی: X مگابایت»
  به‌همراه بزرگ‌ترین کلیدهای مصرف‌کننده. کاربر **می‌فهمد**، به‌جای اینکه فکر کند ذخیره شد.
- **`isEmptyish()` — درس گران‌بها:** مقدارهای `[]`، `{}`، `null` و `""` «خالی» شمرده می‌شوند.
  بدون این، اگر اپ یک‌بار با وضعیت تهی لود می‌شد (مثلاً `beforeunload` وضعیت درون‌حافظهٔ
  خالی را می‌نوشت)، کلید جدید `[]` می‌گرفت و مهاجرت برای همیشه بلاک می‌شد و دادهٔ قدیمی گم می‌شد.
- **گارد fallback:** در هر `saveData`، اگر `window.EmaratStorage` موجود نباشد (کش کهنه)،
  نوشتن با `localStorage.setItem` ساده انجام می‌شود تا اپ **هرگز نشکند**.

### ترتیب بارگذاری (حیاتی)
`<script src="../storage-guard.js"></script>` باید **پیش از** اولین `<script>` درون‌خطی صفحه بیاید
(نه قبل از `</body>`). در ۳۹ صفحهٔ اپ‌های درصد این‌گونه تزریق شد.

### اصلاح `cloud-sync.js`
```javascript
// قبل: ابر میتوانست دادهٔ گوشی را بازنویسی کند
if (isLocalEmpty || cloudBackup.timestamp > localTimestamp) { ...restore... }

// بعد: ابر فقط «پرکنندهٔ جای خالی» است
if (isLocalEmpty) { ...restore... }
```
دادهٔ گوشی هرگز با نسخهٔ ابری جایگزین نمی‌شود. برای انتقال بین دستگاه‌ها، از بکاپ
گیت‌هاب (`autoSyncFromBackup`) استفاده کنید که **ادغام افزایشی** دارد.

### مهاجرت کلیدهای `gold`
کلیدهای بی‌پسوند به `gold_*` منتقل شدند (`gold_percents`, `gold_trash`, `gold_goal`,
`gold_highlightedStates`, `gold_highlightedPointIndices`, `gold_statsMenuOpen`) با
مهاجرت خودکار در اولین بارگذاری. دادهٔ کاربر حفظ می‌شود و کلید قدیمی پاک می‌شود.

### تست‌های تأییدشده
| تست | نتیجه |
|---|---|
| ۳۹ صفحهٔ اپ‌های درصد: بارگذاری، بدون خطای کنسول، بدون ۴۰۴ | ✅ |
| پر کردن حافظه تا سقف → `safeSet` روی کلید واقعی | `ok:false` + دادهٔ قبلی **دست‌نخورده** + پیام فارسی |
| `safeSetBatch` با کلید بزرگ در میانه | rollback کامل، هیچ کلیدی تغییر نکرد |
| مهاجرت کلیدهای قدیمی `gold` (۲ درصد + ۱ حذف + هدف) | همه منتقل شد، UI هم ۲/۱ نشان داد |
| ابر کهنهٔ ۴ ماه پیش + گوشی با دادهٔ تازه | دادهٔ تازه حفظ شد (`[4.4, 5.5]`) |
| `scripts/check-refresh-button.py` و وابستگی خارجی | ✅ پاس / صفر |

### ⚠️ نکتهٔ باقی‌مانده برای کاربر
اگر پیام «حافظهٔ مرورگر پر است» دیدید، یعنی هنوز آن ۸٫۹۷ مگابایت کلید بیگانه آنجاست.
راه‌حل قطعی: در DevTools → Application → Local Storage، کلیدهای `symbolsCache`،
`navAnalysisDatasets`، `navChartListDatasets`، `marjan_images_v1`، `navAnalysisData` را
پاک کنید (یا از «جعبهٔ نجات» بکاپ بگیرید و داده‌های اضافی را حذف کنید).

---

## 🚨 باگ بحرانی «چهار ماه عقب رفتن داده» — ریشهٔ واقعی و درمان کامل (v104)

### نشانه
کاربر گزارش داد پس از به‌روزرسانی یا ساخت وب‌اپ جدید، تاریخچهٔ درصدها **چهار ماه به عقب** برمی‌گردد و بعضی کلیدها قدیمی می‌شوند — مخصوصاً در «ثبت درصد ۱ تا ۹».

### 🔴 ریشهٔ ۱ — `beforeunload → saveData()` وضعیت کهنه را می‌نویسد
سه اپ `gold`، `gold2`، `gold4` روی `beforeunload` به `saveData()` وصل بودند. اگر صفحه با **حافظهٔ خالی** بارگذاری می‌شد (مثلاً کلید تازه/مهاجرت‌نشده، یا خطای خواندن)، هنگام بستن، آرایهٔ **درون‌حافظهٔ خالی** روی دادهٔ سالم `localStorage` می‌نشست و **کل تاریخچه نابود می‌شد**.
- **اثبات:** seed کردن ۲ رکورد، سپس ناوبری به صفحهٔ دیگر → `percents` شد `[]`.
- **درمان:** پرچم `stateLoaded` / `window.__stateLoaded` که فقط بعد از بارگذاری داده ست می‌شود؛ `saveData` پیش از آن `return` می‌کند. به‌علاوه ادغام محافظتی: هیچ رکوردی که در حافظه نیست از `localStorage` حذف نمی‌شود (مگر در `trash` باشد).

### 🔴 ریشهٔ ۲ — مهاجرت کلید بدون آینه، ۶ مصرف‌کننده را کور کرد
کلید `percents` به `gold_percents` منتقل شد ولی این‌ها هنوز قدیمی می‌خواندند:
| فایل | نقش |
|---|---|
| `monitor/index.html` | دیدبان — دادهٔ ثبت درصد ۱ صفر می‌شد |
| `detective/index.html` | بکاپ/بازیابی — کل gold دیده نمی‌شد |
| `profit-calculator/calc2.html` | منبع دیدبان خالی |
| `gold/calculator.html` | `PERCENT_LIST_KEY="percents"` → درصد در کلید قدیم می‌نوشت |
| `gold/percent.html` | `__emaratAutoSync` و شنوندهٔ `storage` |
- **درمان:** `EmaratStorage.registerMirror(master, mirror)` — هر نوشتن روی کلید اصلی، آینه را هم می‌نویسد. جهت همیشه **master → mirror** است (نه برعکس؛ وگرنه آینهٔ خالی، master را پاک می‌کند).

### 🔴 ریشهٔ ۳ — `detective` با `localStorage.clear()` کل origin را نابود می‌کرد
`handleFullImport` اول `localStorage.clear()` می‌زد و بعد فایل را می‌نوشت. چون همهٔ اپ‌ها یک origin مشترک دارند، یک کلیک بازیابی، دادهٔ **همهٔ ۹ اپ** را پاک می‌کرد.
- **درمان:** فقط کلیدهای موجود در فایل نوشته می‌شوند؛ هیچ `clear()`ی نیست. پیام تأیید هم صادق شد.

### 🟢 حافظهٔ قدرتمند مرورگر (IndexedDB) — درخواست کاربر: «همهٔ اپ‌ها از حافظهٔ قدرتمند استفاده کنند»
`storage-guard.js` نسخهٔ ۲:
- **هوک سراسری:** `localStorage.setItem` بازنویسی می‌شود تا هر نوشتن خودکار در IndexedDB (`emarat_power_store`) آینه شود. سهمیهٔ IndexedDB صدها مگابایت تا چند گیگابایت است در برابر ~۱۰ مگابایت localStorage.
- **پر شدن حافظه:** اگر `QuotaExceededError` رخ دهد، داده در IndexedDB محفوظ می‌ماند و در بارگذاری بعدی برمی‌گردد.
- **`shadowHeal()`:** فقط کلیدهای **کاملاً غایب** را برمی‌گرداند. کلید موجود ولی خالی (`"[]"`) وضعیت واقعی اپ است و دست نمی‌خورد.
- **مهر زمانی در سایه:** هر رکورد `{v, t}` ذخیره می‌شود تا سایهٔ کهنه روی دادهٔ تازه ننشیند.
- **⚠️ دام رفرش تصادفی:** نسخهٔ اول `autoHealOnLoad` کلیدهای «خالی‌نما» را هم بازیابی می‌شمرد و صفحه را بی‌دلیل رفرش می‌کرد (`Execution context was destroyed` در تست). درمان: رفرش فقط وقتی واقعاً کلیدی نجات یابد.

### 📦 پوشش
`storage-guard.js` در `<head>` **۶۰ صفحه** (نه انتهای `<body>`) تزریق شد — چون هوک باید **قبل از** کد اپ نصب شود. تزریق با `rfind('</body>')`/`<head>` و شمارش `grep -c` تأیید شد (هر صفحه دقیقاً ۱).

### ✅ تست (۳۱ سنجه، همه موفق)
| سناریو | نتیجه |
|---|---|
| ۱۲۰ رکورد چهارماهه + مهاجرت | ✅ ۱۲۰ در هر دو کلید |
| رفت‌وبرگشت بین اپ‌ها (`beforeunload`) | ✅ ۱۲۰ سالم |
| ثبت جدید بعد از چهار ماه | ✅ ۱۲۱ (نه ۱) |
| `localStorage` خالی → بازیابی از IndexedDB | ✅ ۱۲۱ بازگشت |
| دادهٔ کهنهٔ ابر | ✅ محلی دست‌نخورده |
| پر شدن حافظه | ✅ داده در IndexedDB |
| دیدبان/کارآگاه/ماشین‌حساب | ✅ همه داده را می‌بینند |
| ۹ اپ gold | ✅ بدون خطا |

### 🐛 نکتهٔ `gym/index.html`
این صفحه روی `file://` **hang می‌کند** — با **و بدون** `storage-guard`. یعنی باگ از قبل موجود است و ربطی به این تغییر ندارد (روی HTTPS سالم است).

### 🔁 نسخه
`CACHE_NAME` → `emarat-portal-v104` · آینهٔ اندروید همگام شد.

### 🐛 باگ آلودگی کلید «setItem» — رفع‌شده در v105

**نشانه:** پس از v104، در `Object.keys(localStorage)` کلیدی به نام `setItem` با مقدار `null` ظاهر می‌شد.

**ریشه:** `installWriteHook()` با `localStorage.setItem = function(){}` هوک را روی **نمونهٔ** localStorage می‌نوشت. مرورگر این assignment را به‌عنوان یک **آیتم ذخیره‌شده** ثبت می‌کند (نه یک متد) → کلید زائد `setItem` ساخته می‌شد.

**درمان:** هوک روی `Storage.prototype.setItem` نوشته می‌شود (نه روی نمونه)، و `cleanupPoisonKey()` در بارگذاری کلید آلوده را یک‌بار حذف می‌کند. مقدار آن هرگز داده نبود، پس حذف بی‌خطر است.

**درس:** هرگز متدهای `localStorage` را روی **نمونه** override نکن؛ همیشه `Storage.prototype`. وگرنه یک کلید زائد در حافظهٔ کاربر می‌کاری و سهمیهٔ تنگ را تنگ‌تر می‌کنی.

### 🔴 پاپ‌آپ قرمز «حافظهٔ معمولی پر است» — نگهبان است، نه باگ

با دادهٔ واقعی کاربر (۵.۰۴ مگابایت در ۳۴۵ کلید) و سهمیهٔ ~۱۰ مگابایت، **۴.۱۱ مگابایت** آن مال کلیدهای **یتیم** است:

```
symbolsCache            1.15 MB
navAnalysisDatasets     1.15 MB
navChartListDatasets    0.98 MB
marjan_images_v1        0.69 MB
navAnalysisData         0.14 MB
```

این کلیدها در **هیچ‌جای مخزن نیستند** (نه در کد، نه در ۱۰۸۹ کامیت) — از اپ دیگری روی همان دامنهٔ `github.io` آمده‌اند و هیچ اپی آن‌ها را نمی‌خواند یا پاک نمی‌کند.

پاپ‌آپ قرمز (`#8c2b20`) از `quotaMessage()` می‌آید و یعنی: **نوشتن در localStorage شکست خورد، ولی داده در IndexedDB سالم است** و در بارگذاری بعدی برمی‌گردد. متن صریح می‌گوید «داده از دست نرفت».

**درمان قطعی برای کاربر:** پاک کردن آن ۵ کلید یتیم از DevTools → Application → Local Storage. این کار ۴.۱ مگابایت آزاد می‌کند و پاپ‌آپ برای همیشه تمام می‌شود. **هیچ دادهٔ اپی از دست نمی‌رود.**

### 🔔 پاپ‌آپ «حافظه پر است» — یک بار برای همیشه (v106)

**تصمیم کاربر:** گزینهٔ «یک بار تا ابد» (نه هر نشست، نه هر نسخه).

**پیاده‌سازی:** یک پرچم مشترک `emarat_quota_warned_v1` در `localStorage` که **هر چهار** منبع هشدار قرمز را کنترل می‌کند:

| منبع | قبلاً | الان |
|---|---|---|
| `warnIfCritical()` | `sessionStorage` → هر نشست یک بار | پرچم مشترک |
| `safeSet._warned` | هر بارگذاری صفحه یک بار | پرچم مشترک |
| `safeSetBatch._warned` | هر بارگذاری صفحه یک بار | پرچم مشترک |
| `installWriteHook._warned` | هر بارگذاری صفحه یک بار | پرچم مشترک |

**Re-arm (تسلیح مجدد):** `rearmIfRecovered()` در هر بارگذاری چک می‌کند؛ اگر مصرف زیر **۸۰٪** بیاید پرچم برداشته می‌شود. پس اگر کاربر فضا آزاد کند و بعداً دوباره پر شود، **یک** هشدار تازه می‌گیرد — نه بیشتر.

**تست (۷/۷ + ۱۴/۱۴):** اولین پر شدن = دقیقاً ۱ هشدار · ۵ رفرش بعدی = صفر · آزادسازی = پرچم برداشته شد · پر شدن دوباره = ۱ هشدار تازه · ۳ رفرش بعدی = صفر.

**⚠️ نکته:** کلیدهای یتیم (`symbolsCache` و…) به تصمیم کاربر **دست‌نخورده** ماندند. یعنی حافظه همچنان پر می‌ماند؛ فقط هشدارش دیگر تکرار نمی‌شود. داده در IndexedDB سالم است.

### 📱 محافظ در دو آینهٔ اندرویدی (v106)

`fund-automation-android/.../webapp/usage/index.html` و `restricted/android/.../restricted/index.html` تنها صفحاتی بودند که `localStorage` داشتند ولی محافظ نداشتند. اکنون `<script src="../storage-guard.js">` در ابتدای `<head>` هر دو تزریق شده است.

**نکته:** تغییر در `assets` اندروید فقط با **بیلد و نصب مجدد APK** به گوشی می‌رسد.

### 🪞 آینهٔ کامل + آزادسازی فضای یتیم (v107)

**مسئله:** هوک `installWriteHook` فقط نوشتن‌های **بعد از نصب** را آینه می‌کرد. کلیدهایی که پیش از v104 نوشته شده بودند (مثل `baharan_percents`، `energy_fund_synergy`، `symbolsCache`) هیچ آینه‌ای در IndexedDB نداشتند — شکاف مهاجرت. تست با صفحهٔ خام (بدون محافظ) این شکاف را ثابت کرد.

**راه‌حل — دو تابع جدید در `storage-guard.js`:**

| تابع | کار |
|---|---|
| `mirrorAll(opts)` | هر کلید localStorage که در IndexedDB نیست را کپی می‌کند. **هرگز کلید موجود را بازنویسی نمی‌کند** (سایه ممکن است تازه‌تر باشد). یک بار در هر نشست (`sessionStorage.emarat_mirror_all_done`). |
| `freeVerifiedSpace()` | فقط کلیدهای `ORPHAN_KEYS` را آزاد می‌کند، و **فقط اگر** کپیِ بایت‌به‌بایت یکسان در IndexedDB موجود باشد. |

**فهرست سفید `ORPHAN_KEYS`** (۹ کلید، هیچ‌کدام در مخزن خوانده نمی‌شوند — با `grep` تأیید شد):
`symbolsCache`, `navAnalysisDatasets`, `navChartListDatasets`, `navAnalysisData`, `navAnalysisMeta`, `navAnalysisCurrentId`, `navChartListCurrentId`, `navAnalysisMigratedToIDB_v1`, `marjan_images_v1`

**⚠️ چرا کلیدهای اپ‌ها آزاد نمی‌شوند؟** ۶۴۷ جا در کد `localStorage.getItem()` **همگام** می‌خواند و هیچ‌کدام `await` ندارند. IndexedDB ناهمگام است و نمی‌تواند جای `getItem` را بگیرد. اگر localStorage خالی شود، اپ‌ها `null` می‌بینند → همان باگ «چهار ماه عقب» ولی دائمی. پس **LS اصل است، IDB کپی**.

**جریان در `autoHealOnLoad`:**
```
shadowHeal() → اگر کلید غایبی بود، بازگردان + رفرش
     ↓
mirrorAll() → شکاف را ببند
     ↓
freeVerifiedSpace() → فقط یتیم‌های تأییدشده را آزاد کن
```

**نتایج تست:**
- تست واقعی‌نما (۱.۵۷ MB، ۱۵ کلید): حافظه به **۰.۰۴ MB** رسید (۹۷٪ آزاد)، ۳۰۰۰ ردیف NAV + ۸۰۰ نماد + ۵ تصویر کامل منتقل شدند، ۴۴۳ رکورد gold سالم.
- رگرسیون ۱۲/۱۲: مهاجرت ۱۲۵ رکورد، ۴ رفت‌وبرگشت، ۹ اپ بدون خطا، پاپ‌آپ یک‌باره.

**تله‌ها:**
1. `EmaratStorage.health()` **همگام** است، Promise نیست (`shadowAll` و `shadowCount` ناهمگام‌اند).
2. `shadowAll()` ردیف خام `{v, t}` برمی‌گرداند، نه `{value, at}` — `unwrapShadow()` را برای تبدیل استفاده کن.
3. `navAnalysisMigratedToIDB_v1 = 1` نشان می‌دهد آن اپ NAV خودش قبلاً مهاجرت کرده و کپی localStorage فقط باقی‌مانده بوده.

**بامپ:** `CACHE_NAME` → `emarat-portal-v107`.

### 💾 گیج دو محل ذخیره‌سازی در «جعبهٔ نجات» (v108)

**هدف:** کاربر با یک نگاه ببیند هر دو حافظه چقدر پر است، بدون خواندن عدد.

**دو گیج دایره‌ای SVG** (بدون کتابخانه، فقط `stroke-dasharray`/`stroke-dashoffset`):

| گیج | منبع | سهمیه |
|---|---|---|
| حافظهٔ معمولی | محاسبهٔ واقعی مجموع `key.length + value.length` | **اندازه‌گیری واقعی** با `EmaratStorage.probeQuota()` |
| حافظهٔ قدرتمند | `EmaratStorage.shadowAll()` | `navigator.storage.estimate().quota` |

**رنگ پویا:** سبز `<75٪` → زرد `75-89٪` → قرمز `≥90٪` (هم حلقه و هم نوار).

**سه چیپ آینه:** کلید در localStorage · کلید در IndexedDB · **بدون آینه** (سبز اگر صفر، زرد اگر شکاف).

#### 🚨 تلهٔ گران‌بها ۱ — سهمیهٔ هاردکد غلط است
اول `9.92` هاردکد گذاشتم (عدد رایج وبلاگ‌ها). تست واقعی نشان داد این مرورگر **۴.۵ MB** و `probeFreeMB` هم ۵۰MB در حالت خالی بود. سهمیه بین مرورگرها ۲.۵ / ۵ / ۱۰ MB متغیر است.
**درمان:** `probeQuota()` در `storage-guard.js` — با `rawSet` (نه `setItem`، تا هوک آینه اجرا نشود و IndexedDB بی‌دلیل پر نشود) تکه‌های ۵۱۲KB می‌نویسد، جمع می‌کند، پاک می‌کند. نتیجه در `_quotaProbe` کش می‌شود.

#### 🚨 تلهٔ گران‌بها ۲ — `navigator.storage.estimate().quota` سهمیهٔ IDB نیست
`quota` سهمیهٔ **کل مبدأ** است (اینجا ۱۰۲۴۰ MB = ۱۰GB). نمایش خام آن به‌صورت «۱۰۲۴۰ مگابایت» زشت است.
**درمان:** `fmtQuota()` + `quotaUnit()` — بالای ۱۰۲۴MB به گیگابایت تبدیل می‌شود → «۱۰ گیگابایت».

#### 🚨 تلهٔ گران‌بها ۳ — گرید در موبایل یک‌ستونه می‌شد
`grid-template-columns: 1fr 1fr` + `@media (max-width:400px){ 1fr }` باعث می‌شد در ۳۹۰px (رایج‌ترین عرض موبایل) کارت‌ها زیر هم بیفتند.
**درمان:** مدیاکوئری حذف شد و `min-width:0` روی `.store` گذاشته شد. حالا در ۳۶۰px هم کنار هم‌اند (۱۴۷px هر کدام).

#### تلهٔ ۴ — متن‌های ریز
اولین نسخه فونت ۹.۶px داشت. استاندارد اعمال‌شده: **حداقل ۱۰.۴px** برای متن‌های کمکی (`.store-tech`, `.store-note`, `.mirror-chip span`, `.gauge .cap`).

**اندازه‌گیری‌های نهایی (Puppeteer، ۳۹۰px):**
- کنتراست: کمترین **۵.۳۱** (حد AA = ۴.۵) — بقیه ۶.۳ تا ۱۲.۴
- همپوشانی: **۰**
- المان کوچک‌تر از ۳۶px: **۰**
- سرریز افقی: **۰** (در ۳۶۰/۳۹۰/۱۲۸۰)
- تست ۱۴/۱۴ پاس (۳ ویوپورت + حالت ۹۳٪ پر + رنگ قرمز)

**بامپ:** `CACHE_NAME` → `emarat-portal-v108`.

### 🐛 باگ «حافظه آزاد نشد» — دو ریشهٔ هم‌زمان (v109)

**نشانهٔ کاربر:** گیج می‌گفت «۴.۹۵ از ۴.۹۵ مگابایت — تقریباً پر» در حالی که IndexedDB همه را داشت. یعنی `freeVerifiedSpace()` هرگز اجرا نشده بود.

#### ریشهٔ ۱ — دروازهٔ غلط در `autoHealOnLoad` 🚨
```javascript
// غلط (v107/v108):
mirrorAll().then(function (m) {
    if (!m || !m.mirrored) return null;   // ← اگر آینه کامل بود، آزادسازی رد می‌شد
    return freeVerifiedSpace();
})
```
اگر آینه **از قبل** کامل بود (`mirrored === 0`)، آزادسازی **هرگز** اجرا نمی‌شد. این حالت دقیقاً روی گوشی کاربر رخ می‌داد: v107 آینه را ساخته بود، ولی نسخهٔ v108 آزاد نکرد چون چیزی برای آینه نمانده بود.

**درمان:** شرط حذف شد — `mirrorAll()` همیشه `freeVerifiedSpace()` را صدا می‌زند. آزادسازی خودش بررسی می‌کند که کپی یکسان هست یا نه، پس بی‌خطر است.

#### ریشهٔ ۲ — `shadowPutMany` «fire-and-forget» بود 🚨
```javascript
// غلط: هیچ Promise برنمی‌گرداند
function shadowPutMany(map) {
    openDB().then(function (db) { /* put */ });   // ← بدون return
}
```
`freeVerifiedSpace()` بلافاصله بعد از `mirrorAll()` اجرا می‌شد، در حالی که نوشتن IndexedDB هنوز تمام نشده بود → کپی «یکسان» پیدا نمی‌شد → کلید آزاد نمی‌شد.

**درمان:** `shadowPutMany` اکنون Promise برمی‌گرداند که با `tx.oncomplete` resolve می‌شود. `mirrorAll` هم منتظر آن می‌ماند.

#### باگ سوم — تکرار واحد
`fmtMB()` خودش «کیلو» می‌چسباند و HTML هم «مگابایت» ثابت داشت → «۱۹ کیلو MB».
**درمان:** `usedText()` واحد صحیح را خودش می‌دهد (کیلو/مگا/گیگا) و واحد سهمیه جدا در `<span id="unit*">` است.

#### تست تأیید (Puppeteer، دادهٔ ۱.۵۷ MB)
```
قبل:  localStorage 6 کلید | 1.57 MB
بعد:  localStorage 4 کلید | 0.02 MB   ← ۹۹٪ آزاد
      IndexedDB 10 کلید
      NAV=3000 ردیف ✅ · نماد=900 ✅ · تصویر=5 ✅ · gold=443 ✅
```
۷/۷ تست پاس.

**درس:** در زنجیرهٔ `A().then(B)`, هر تابع میانی **باید** Promise برگرداند، وگرنه `B` قبل از پایان `A` اجرا می‌شود. و هرگز یک عملیات حیاتی را پشت شرطی نگذار که ممکن است در حالت «از قبل انجام‌شده» غلط باشد.

**بامپ:** `CACHE_NAME` → `emarat-portal-v109`.

## 🧘 اسکرول محترم در اپ‌های چت (`chat-autoscroll.js`)

### مشکل
در حین استریم پاسخ، هر توکن یک اسکرول اجباری به پایین می‌داد. پاسخ ۳۰۰ کلمه‌ای = **۳۰۰ اسکرول**. کاربر نمی‌توانست متن قبلی را بخواند؛ هر بار که بالا می‌رفت، فوراً به کف پرت می‌شد.

### سه مقصر واقعی
1. **`scrollToBottom()` در callback استریم** — با هر توکن صدا زده می‌شد (`second-brain/app.js`, `simple-chat`, `ai-chat`).
2. **`scroll-behavior: smooth`** روی `.chat-viewport` — هر اسکرول ۳۰۰ms انیمیشن داشت؛ ۳۰۰ اسکرول روی هم = گیر.
3. **`visualViewport.resize`** — باز/بسته شدن کیبورد هم اسکرول اجباری می‌داد.

### ماژول مشترک: `chat-autoscroll.js` (ریشهٔ مخزن)
```html
<script src="../chat-autoscroll.js"></script>   <!-- باید در <head> باشد -->
```
```javascript
EmaratAutoScroll.attach(chatContainer);   // یک‌بار در init
EmaratAutoScroll.toBottom();              // اسکرول محترم
EmaratAutoScroll.toBottom(true);          // اسکرول اجباری (پیام خود کاربر)
EmaratAutoScroll.beginStream();           // شروع استریم
EmaratAutoScroll.endStream();             // پایان (در finally)
```

### رفتار
| وضعیت | نتیجه |
|---|---|
| کاربر در کف (فاصله ≤ ۸۰px) | اسکرول خودکار ادامه دارد |
| کاربر خودش بالا رفت (فاصله > ۱۴۰px) | اسکرول متوقف، دکمهٔ شناور ظاهر می‌شود |
| کلیک «⬇️ پیام جدید» | پرش به کف + خاموش شدن دکمه |
| کاربر پیام خودش را فرستاد (`force`) | اسکرول اجباری به کف |
| کیبورد باز/بسته شد | فقط اگر در کف بود، اسکرول می‌کند |

### 🚨 درس گران‌بها ۱ — ترتیب بارگذاری اسکریپت
`simple-chat` و `ai-chat` اسکریپت را **انتهای `<body>`** داشتند، ولی `attach()` در **وسط** اسکریپت اصلی صدا زده می‌شد → `window.EmaratAutoScroll` هنوز `undefined` بود → دکمه ساخته نمی‌شد (بی‌صدا).
**درمان:** اسکریپت به `<head>` منتقل شد. **قانون:** هر ماژول مشترکی که در init صدا زده می‌شود، باید **قبل از** اسکریپت اصلی بار شود.

### 🚨 درس گران‌بها ۲ — `bottom: calc(100% + 10px)`
دکمه را **بالای** والدش می‌گذاشت → `y = -54` (بیرون از viewport، دیده نمی‌شد).
**درمان:** `bottom: var(--emr-rb-offset, 16px)` و `placeBtn()` که فاصله را از **بالای نوار ارسال** حساب می‌کند (نه از کف ظرف).

### 🚨 درس گران‌بها ۳ — `smooth` حین استریم
`scroll-behavior: smooth` در حین استریم باعث می‌شد هر `scrollTop =` یک انیمیشن ۳۰۰ms بسازد و کاربر «کشیده» شود.
**درمان:** کلاس `.emr-streaming { scroll-behavior: auto !important }` که `beginStream()` می‌گذارد و `endStream()` برمی‌دارد.

### ✅ استریم لحظه‌به‌لحظه دست‌نخورده ماند
تست: ۲۳ کلمه توکن‌به‌توکن، همه رندر شدند، متن کامل، رشد تدریجی، مارک‌داون (`**bold**` + لیست) سالم.

### تست‌ها
- **۱۳/۱۳** ماژول مستقل (auto-scroll، حفظ موقعیت، دکمه، force، ۴۴px، aria)
- **۲۱/۲۱** روی سه اپ واقعی
- **۱۸/۱۸** بصری (در viewport، بدون تداخل، کنتراست **۱۳.۱۴**، ≥۴۴px)
- **۶/۶** استریم زنده + مارک‌داون

### اتصال
| مورد | مقدار |
|---|---|
| `sw.js` | `'./chat-autoscroll.js'` در ASSETS |
| `CACHE_NAME` | `emarat-portal-v110` |
| اپ‌ها | `second-brain`, `simple-chat`, `ai-chat` |
| شاخه | `Y-9` → `main` |

## 🧱 محافظ سرریز محتوای پیام در «مغز دوم» (v111)

### مشکل
«بعضی مواقع پیام‌های هوش مصنوعی سرریز می‌شود و پشت پلتفرم می‌ریزد، دیده نمی‌شود.»

### ریشهٔ واقعی (اندازه‌گیری‌شده، نه حدس)
`.chat-viewport` دارای `overflow-x: hidden` است؛ پس **هر چیزی که پهن‌تر از قاب شود بی‌رحمانه بریده و ناپدید می‌شود**.

سه مسیر سرریز پیدا شد:

| مسیر | چرا | اندازهٔ واقعی |
|---|---|---|
| **کد با تورفتگی ۴ فاصله** | marked آن را `<pre>` خام می‌سازد؛ **هیچ CSS‌ای برای `pre` نبود** (`overflow-x: visible`، `white-space: pre`) | محتوا ۸۰۴px در قاب ۳۳۴px (۲.۴ برابر) — **کارت هم به ۶۶۵px شکسته می‌شد** |
| جدول ۲۰ ستونه | `min-width: 320px` روی `.table-scroll table` | روی صفحهٔ باریک‌تر از ۳۲۰px سرریز می‌ساخت |
| تصویر بزرگ | هیچ `max-width` نداشت | می‌توانست قاب را بشکند |

**نکتهٔ کلیدی:** کدِ **فنس‌دار** (` ``` `) سالم بود چون `CodeRenderer` کارت با `.code-card-body { overflow-x: auto }` می‌سازد. فقط کد **تورفته** می‌شکست — و مدل‌ها اغلب کد را با تورفتگی می‌دهند، پس «بعضی مواقع» دقیقاً همین بود.

### درمان (دو لایه)
**۱) CSS محافظ (پس‌زمینهٔ امن):**
- `.msg-row`, `.msg-card`, `.msg-body` → `min-width: 0; max-width: 100%`
- `.msg-body pre` → `overflow-x: auto` + قاب + `direction: ltr`
- `.msg-body code` → `overflow-wrap: anywhere`
- `.code-card`, `.table-card`, `.chart-card`, `.math-block-scroll`, `.json-tree-wrap`, `.sb-callout`, `.sb-stats-grid` → `max-width: 100%`
- `.table-scroll table` → `min-width: min(320px, 100%)`
- `.msg-body img` → `max-width: 100%; height: auto`

**۲) ارتقای کد تورفته (`enhanceRawCodeBlocks`):**
هر `<pre>` بدون `.code-card` به کارت حرفه‌ای `CodeRenderer` تبدیل می‌شود → شمارهٔ خط، رنگ‌آمیزی، کپی، جمع‌کردن.

### 🚨 دام: `min-width: 0` الزامی است
در چیدمان flex، فرزند به‌طور پیش‌فرض `min-width: auto` دارد و **کوچک‌تر از محتوایش نمی‌شود**. بدون `min-width: 0`، حتی `max-width: 100%` هم کار نمی‌کند.

### ✅ تست (۲۴/۲۴)
۸ حالت × ۲ (عادی/استریم): کد تورفته، JSON تورفته، کد فنس‌دار، فنس ناتمام حین استریم، URL بلند، کلمهٔ بدون فاصله، جدول ۲۰ ستونه، کارت آمار.
معیار: هیچ عنصری «بیرون از viewport و بدون نیای اسکرول‌پذیر» نباشد + `bodyScrollWidth ≤ clientWidth` + بدون اسکرول افقی صفحه.
رگرسیون: تیتر/پررنگ/مورب/لیست/نقل‌قول/جدول/کد فنس‌دار (دقیقاً **۱** کارت، نه دو) — همه سالم.

### اتصال
`CACHE_NAME` → `emarat-portal-v111` · شاخه `Y-9` → `main`

## 📝 پیش‌نویس‌ها و ویرایش درجای پیام در «مغز دوم» (v112)

### قانون حاکم: **هیچ‌چیز هرگز پاک نمی‌شود**
تصمیم صریح کاربر: «من می‌خوام هیچی پاک نشه». این قانون بر همهٔ تصمیم‌های طراحی اولویت دارد.
هر جا کد می‌توانست چیزی را حذف کند، به‌جایش **آرشیو** می‌کند (`archived: true`).

### زیرساخت: IndexedDB (نه localStorage)
- `dbVersion` از **۱ به ۲** رفت و انبار `drafts` اضافه شد.
- **🚨 ارتقای امن:** بلوک `onupgradeneeded` فقط `if (!db.objectStoreNames.contains(...))` است. هرگز `deleteObjectStore` صدا زده نمی‌شود، پس `conversations`/`secrets`/`presets` و همهٔ گفتگوهای کاربر دست‌نخورده می‌مانند. تست ۱ تأیید می‌کند هر چهار انبار پس از ارتقا وجود دارند.
- `putMany()` برای نوشتن دسته‌ای اضافه شد.

### کلاس `DraftManager` (انبار `drafts`)
دو نوع رکورد در یک انبار، با فیلد `kind`:

| `kind` | معنی | فیلدها |
|---|---|---|
| `draft` | متنی که نوشتی و نفرستادی | `id, convId, text, createdAt, updatedAt, archived, consumedAt?` |
| `revision` | نسخهٔ قبلی یک پیام | `id, msgId, convId, text, label, createdAt` |

متدها: `saveDraft`, `liveDrafts`, `archivedDrafts`, `findForConversation`, `archiveDraft`, `consumeDraft`, `revisionsOf`, `addRevision`, `clearDrafts`.

- `MAX_DRAFTS = 60` — قدیمی‌ترها **آرشیو** می‌شوند، حذف نمی‌شوند.
- ارسال پیام → `consumeDraft()` (آرشیو، نه حذف).
- خالی کردن کادر تایپ → پیش‌نویس آرشیو می‌شود (متن حفظ می‌شود).

### ذخیرهٔ خودکار پیش‌نویس
- **debounce ۵۰۰ms** روی هر `input` (`scheduleDraftSave`).
- **flush فوری** روی `pagehide` / `beforeunload` / `visibilitychange === 'hidden'` (`flushDraftSave`).
- بازگردانی خودکار پیش‌نویسِ گفتگوی فعال در `bootstrap()` (`restoreActiveDraft`) — **فقط اگر کادر تایپ خالی باشد** تا نوشتهٔ کاربر را پایمال نکند.

### 🚨 تلهٔ `openModal` / `closeModal`
این‌ها **متد کلاس `AppController`** هستند، نه تابع سراسری. صدا زدن `openModal('x')` بدون `this.` خطای `openModal is not defined` می‌دهد و مودال باز نمی‌شود (باگ واقعی که تست گرفت). همیشه `this.openModal(...)`.

### ویرایش درجا (`openInlineUserEdit`)
- `async` است (نسخه‌ها را از IndexedDB می‌خواند) — **باید `await` شود**.
- حباب خودش به `textarea` تبدیل می‌شود (`bodyEl.innerHTML = ''` سپس `.edit-msg-box`).
- سه دکمه:
  - **💾 ذخیره** — فقط متن را عوض می‌کند. هیچ پیامی حذف نمی‌شود.
  - **📤 ذخیره و ارسال مجدد** — متن را عوض می‌کند **و** یک پیام کاربر تازه در انتها `push` می‌کند. **هیچ `slice()` وجود ندارد.**
  - **✕ انصراف**
- قبل از هر ویرایش، `addRevision(msgId, convId, original, 'قبل از ویرایش')` اجرا می‌شود.
- نوار «🕘 N نسخهٔ قبلی» **همیشه** رندر می‌شود (حتی وقتی خالی است) تا وضعیت برای کاربر روشن باشد.
- کلیک روی چیپ نسخه → متن در textarea گذاشته می‌شود؛ ثبت با «💾 ذخیره».
- در حین استریم، ویرایش مسدود است (`isGenerating`).
- پیام ویرایش‌شده `editedAt` و `editCount` می‌گیرد → نشان «ویرایش‌شده» با tooltip زمان در هدر پیام.

### 🚨 تفاوت بنیادین با نسخهٔ قبل
```js
// قبل (داده از دست می‌رفت):
conv.messages = conv.messages.slice(0, idx + 1);

// بعد (هیچ‌چیز پاک نمی‌شود):
conv.messages.push({ ...newUserMsg, resentFrom: msgId });
```

### حباب فقط برای پیام کاربر
`.msg-row.assistant .msg-card` → `background: transparent; border-color: transparent`.
پاسخ مدل مثل یک مقالهٔ تمام‌عرض خوانده می‌شود؛ حباب فقط برای پیام‌های خود کاربر.

### پنل پیش‌نویس‌ها
- دکمهٔ `📝 پیش‌نویس‌ها` در نوار ابزار کامپوزر + نشان تعداد (`draftCountBadge`).
- مودال `draftsModal`: جست‌وجو + سوییچ `📦 آرشیو` / `↩️ بازگشت`.
- هر ردیف: پیش‌نمایش خط اول (۹۰ کاراکتر) + زمان + تعداد کاراکتر + نام گفتگو + سه دکمه (`↩️ ادامه`, `📋 کپی`, `📦 آرشیو`).
- «↩️ ادامه» اگر پیش‌نویس مربوط به گفتگوی دیگری باشد، **آن گفتگو را فعال می‌کند** و متن را در کادر می‌گذارد.

### ✅ تست‌ها (۴۷ تست، ۰ شکست)
| فایل | تعداد | پوشش |
|---|---|---|
| `t.js` | ۳۰ | ارتقای DB، ذخیره/بازیابی پیش‌نویس، پنل، حباب‌ها، ویرایش درجا، حفظ ۴ پیام، پایداری پس از رفرش، بازگشت به نسخهٔ قبلی |
| `reg.js` | ۸ | اتصال، dbVersion، اسکرول محترم، بستن مودال، صفر خطای کنسول |
| `flow.js` | ۹ | چرخهٔ کامل نوشتن→ارسال→آرشیو→پیش‌نویس جدید، بازگرداندن از آرشیو، جست‌وجو |
| `verify.js` (سرریز) | ۲۴ | رگرسیون محافظ سرریز — سالم ماند |

**تست کلیدی:** پس از ویرایش پیام میانی، `conv.messages.length === 4` باقی می‌ماند و پیام‌های ۳ و ۴ عیناً دست‌نخورده‌اند.

### 🐛 دو باگ واقعی که تست گرفت
1. `openModal is not defined` — متد کلاس بود، بدون `this.` صدا زده شده بود.
2. نوار نسخه‌های قبلی فقط وقتی نسخه وجود داشت رندر می‌شد → کاربر «هیچ» نمی‌دید و فکر می‌کرد قابلیت نیست.

### اتصال
`CACHE_NAME` → `emarat-portal-v112` · شاخه `Y-9` → `main`

## 🎛️ منوی کشویی ابزارها + آواتار پیام + فلش پیش‌نویس‌ها در «مغز دوم» (v113)

### ۱) منوی کشویی ابزارها (`.tools-menu-wrap`)
نوار پایین کامپوزر از **۳ دکمهٔ جدا + متن** به **یک دکمهٔ `⋯`** تبدیل شد.

| قبل | بعد |
|---|---|
| `[🌐 اینترنت: خاموش] [📎 فایل] [📝 پیش‌نویس‌ها]` | `[⋯ ●]` — یک دکمه |

- گزینه‌ها: `#btnWebToggle` · `#btnAttachFile` · `#btnOpenDrafts` — **همان شناسه‌های قبلی**، پس هیچ کد دیگری نشکست.
- **`aria-haspopup` + `aria-expanded` + `aria-controls` + `role="menu"`** برای دسترس‌پذیری.
- بسته‌شدن با: کلیک بیرون · کلید `Esc` · انتخاب هر گزینه (به‌جز سوییچ اینترنت که باز می‌ماند).
- موقعیت: `position: absolute; bottom: calc(100% + 8px); inset-inline-end: 0` — همیشه بالای دکمه، داخل صفحه.
- `max-height: 60vh; overflow-y: auto` برای صفحه‌های کوتاه.

### 🚨 نکتهٔ حیاتی: وضعیت اینترنت نباید پنهان شود
چون متن «اینترنت: روشن/خاموش» داخل منو رفت، یک **نقطهٔ وضعیت** روی خود دکمهٔ `⋯` گذاشته شد:
- `.tools-dot` خاکستری = خاموش · `.tools-dot.on` سبز + هاله = روشن
- متد `syncToolsDot()` در `syncHeaderAndToggles()` صدا زده می‌شود (همان‌جا که تم/مدل به‌روز می‌شود).

### ۲) دکمهٔ توقف دیده نمی‌شود
`#btnStopMsg` **در DOM می‌ماند** (برای سازگاری و تست) ولی `hidden` + `display:none` است.

به‌جایش، **دکمهٔ ارسال نقش توقف می‌گیرد** — متد `syncSendButtonMode()`:

| حالت | متن | کلاس | tooltip |
|---|---|---|---|
| عادی | `➤` | — | ارسال پیام |
| در حین تولید | `■` | `.is-stopping` (پس‌زمینهٔ قرمز) | توقف فوری تولید |

- کلیک `#btnSendMsg`: اگر `isGenerating` → `stopGeneration()`، وگرنه `handleSend()`.
- `syncSendButtonMode()` در سه نقطه صدا زده می‌شود: شروع تولید، `finally` پایان، و `syncHeaderAndToggles()`.

### ۳) علامت (آواتار) کنار حباب پیام کاربر
- هر پیام `role === 'user'` یک `<span class="msg-avatar">👤</span>` می‌گیرد و ردیف کلاس `has-avatar` می‌گیرد.
- چیدمان: `.msg-row.user.has-avatar { display: grid; grid-template-columns: auto minmax(0,1fr); }`
- **`minmax(0, 1fr)` الزامی است** — بدون آن، ستون دوم کوچک‌تر از محتوایش نمی‌شود و سرریز برمی‌گردد.
- پاسخ مدل آواتار **نمی‌گیرد** (حباب هم ندارد).

### ۴) فلش جابه‌جایی بین پیش‌نویس‌ها
نوار `.draft-nav` در مودال پیش‌نویس‌ها:

```
[▲]  ۲ / ۵  [▼]              [↩️ استفاده]
```

- `#btnDraftPrev` / `#btnDraftNext` / `#btnDraftUse` + `#draftNavCounter`
- کلیدهای **`ArrowUp` / `ArrowDown`** و **`Enter`** داخل مودال (وقتی فوکوس روی جست‌وجو نیست).
- ردیف انتخاب‌شده `.is-focused` می‌گیرد (قاب accent + نوار کناری) و `scrollIntoView({block:'nearest'})`.
- کلیک روی ردیف = انتخاب · **دابل‌کلیک = استفادهٔ فوری**.
- متدهای `currentDraftItems()` / `moveDraftFocus()` / `highlightDraftRow()` / `useFocusedDraft()` / `applyDraftToComposer()`.

### 🚨 باگ واقعی که تست گرفت
`moveDraftFocus()` شمارنده را به‌روز می‌کرد ولی **وضعیت `disabled` فلش‌ها را نه** → در آخرین پیش‌نویس، فلش «بعدی» همچنان فعال می‌ماند و کاربر فکر می‌کرد پیش‌نویس بیشتری هست. درمان: `highlightDraftRow()` حالا `disabled` هر سه کنترل را هم همگام می‌کند.

### ✅ تست‌ها (۱۰۶ تست، ۰ شکست)
| فایل | تعداد | پوشش |
|---|---|---|
| `t2.js` | ۳۵ | منو (باز/بسته/بیرون/Esc/موقعیت)، حذف دکمه‌های قدیمی، نقطهٔ اینترنت، توقف روی دکمهٔ ارسال، آواتار، فلش پیش‌نویس، استفاده با فلش |
| `t.js` | ۳۰ | پیش‌نویس/ویرایش/IndexedDB (رگرسیون) |
| `flow.js` | ۹ | چرخهٔ کامل پیش‌نویس (رگرسیون) |
| `reg.js` | ۸ | اتصال‌ها + صفر خطای کنسول (رگرسیون) |
| `verify.js` | ۲۴ | محافظ سرریز (رگرسیون) |

### اتصال
`CACHE_NAME` → `emarat-portal-v113` · شاخه `Y-9` → `main`

## 🔧 رفع سه باگ چیدمان + فلش نسخه‌های پیام در «مغز دوم» (v114)

### 🚨 باگ ۱ — مربع فیروزه‌ای «۰» همیشه دیده می‌شد
**نشانه:** کنار دکمهٔ ابزارها یک مربع فیروزه‌ای ۱۸×۱۸ با متن `0` بود، حتی با صفر پیش‌نویس.

**دو ریشهٔ هم‌زمان:**
1. **`[hidden]` بی‌اثر بود.** `.draft-count-badge { display: inline-flex }` ویژگی `hidden` مرورگر (`display:none`) را بازنویسی می‌کرد. اندازه‌گیری: `hidden=true` ولی `display="flex"`.
2. **`String(0).toLocaleString('fa-IR')` عدد را فارسی نمی‌کند.** `String.prototype.toLocaleString` همان `toString` است → `"0"` لاتین می‌ماند.

**درمان:**
```css
[hidden] { display: none !important; }
```
```js
badge.textContent = count === 0 ? '' : (count > 9 ? '۹+' : count.toLocaleString('fa-IR'));
badge.hidden = count === 0;
```
**درس:** `Number.prototype.toLocaleString` فارسی می‌سازد، ولی `String.prototype.toLocaleString` **هیچ کاری نمی‌کند**. همیشه اول `Number` باشد.

### 🚨 باگ ۲ — دکمهٔ `⋯` دیده نمی‌شد (زیر متن می‌رفت)
**نشانه:** کاربر گفت «دکمهٔ ابزارها را نمی‌بینم».

**ریشه:** `.composer-toolbar` مقدار `flex-wrap: wrap` داشت و متن `ارسال متن ساده…` با `white-space: nowrap` عرض **۲۳۸px** می‌خواست. مجموع با دکمه (۷۰px) از عرض ۳۷۰px بیشتر می‌شد → `⋯` به **سطر دوم** رانده می‌شد.

**درمان:** متن حذف شد + `flex-wrap: nowrap` + `justify-content: flex-start`.

### 🚨 باگ ۳ — منو از لبهٔ صفحه بیرون می‌زد
**نشانه:** منو باز می‌شد ولی نیمی از آن بیرون viewport بود (تست: `inVp=false`).

**ریشه — تلهٔ RTL:** در `dir="rtl"`، **`inset-inline-end` به `left` نگاشت می‌شود**، نه `right`.
اندازه‌گیری واقعی:

| مقدار | `left` محاسبه‌شده | نتیجه |
|---|---|---|
| `inset-inline-end: 0` | `left: 0` | منو از ۳۳۳ تا ۵۶۵ → **بیرون صفحه** ❌ |
| `inset-inline-start: 0` | `right: 0` | منو از ۱۴۸ تا ۳۸۰ → **داخل** ✅ |

**درمان:** `inset-inline-start: 0` (یعنی راست در RTL).
**درس:** در RTL، «شروع» = راست و «پایان» = چپ. هر جا می‌خواهی چیزی به لبهٔ **راست** بچسبد، `inset-inline-start` است.

### 🚨 باگ ۴ — ترتیب نسخه‌ها می‌پرید
**نشانه:** سه نسخه پشت‌سرهم ساخته می‌شد، ولی فلش قبلی ترتیب اشتباه می‌داد.

**ریشه:** `addRevision` از `Date.now()` استفاده می‌کرد. سه فراخوانی در **یک میلی‌ثانیه** → `createdAt` یکسان → `sort` بی‌ثبات.

**درمان:** زمان اکیداً صعودی:
```js
const createdAt = Math.max(Date.now(), (this._lastRevisionAt || 0) + 1);
this._lastRevisionAt = createdAt;
```
**درس:** هر ترتیب‌دهی بر پایهٔ `Date.now()` باید یک «تضمین یکتایی» داشته باشد؛ وگرنه عملیات دسته‌ای آن را می‌شکند.

### ✨ گزینهٔ 🅰️ — فلش نسخه‌ها کنار حباب پیام
`buildRevisionNav(msg, bodyEl)` در `buildMessageActions` برای پیام‌های کاربر:

```
[✏️ ویرایش] [📤 ارسال مجدد] [📋 کپی] [📝 پیش‌نویس]  [◀ ۳/۴ ▶]
```

- نسخه‌ها: `revisionsOf(msg.id)` معکوس (قدیمی → جدید) + متن فعلی به‌عنوان آخرین نسخه.
- شروع از نسخهٔ فعلی (`idx = length - 1`).
- `◀ ▶` متن حباب (`.user-plain-body`) را همان‌جا عوض می‌کنند — **بدون ورود به حالت ویرایش**.
- پیام بدون نسخه: `۱/۱` + `.is-empty` + هر دو فلش غیرفعال (به‌جای مخفی‌کردن نوار).
- **`📝 پیش‌نویس`** = متن پیام را به پیش‌نویس‌ها می‌فرستد (بدون حذف پیام).
- پاسخ مدل **نوار ندارد** (فقط پیام‌های کاربر).

### ✅ تست‌ها (۱۳۸ تست، ۰ شکست)
| فایل | تعداد | پوشش |
|---|---|---|
| `t3.js` | ۳۲ | نشان پنهان، حذف متن، دکمهٔ یک‌خطی راست، منو داخل صفحه، فلش نسخه‌ها، چرخهٔ کامل، حالت خالی |
| `t2.js` | ۳۵ | منوی ابزارها + آواتار + فلش پیش‌نویس (رگرسیون) |
| `t.js` | ۳۰ | پیش‌نویس/ویرایش/IndexedDB (رگرسیون) |
| `flow.js` | ۹ | چرخهٔ پیش‌نویس (رگرسیون) |
| `reg.js` | ۸ | اتصال‌ها (رگرسیون) |
| `verify.js` | ۲۴ | محافظ سرریز (رگرسیون) |

### 🧪 روش تشخیص که جواب داد
1. `getComputedStyle` + `getBoundingClientRect` برای هر عنصر → معلوم شد `hidden` بی‌اثر است و منو بیرون است.
2. **ردیابی نویسندهٔ `textContent`** با `Object.defineProperty` روی `Node.prototype` → معلوم شد `refreshDraftBadge` مقدار `"0"` می‌نویسد.
3. تست جداگانهٔ نگاشت `inset-inline-*` در RTL با اندازه‌گیری `left`/`right` محاسبه‌شده.

### اتصال
`CACHE_NAME` → `emarat-portal-v114` · شاخه `Y-9` → `main`

## 🚨 رفع تداخل کلید ذخیره‌سازی (بازگشت چهار ماهه) + تنظیم طول پاسخ و محافظه‌کاری (v115)

### 🔴 باگ بحرانی ۱ — کلید مشترک `github_backup_filepath`
**نشانهٔ کاربر:** «وقتی آپدیت یا وب‌اپ جدید می‌آید، بعضی مواقع کلیدها قدیمی جایگزین می‌شوند و محاسبات چهار ماه به عقب برمی‌گردند.»

**ریشه (اثبات‌شده با تست):** `gold3/price.html`، `gold5/price.html` و `gold6/price.html` همه از **یک کلید مشترک** استفاده می‌کردند:

```
۱. gold3/price.html → setItem('github_backup_filepath', 'backups/gold3_price_backup.json')
۲. gold5/price.html → setItem('github_backup_filepath', 'backups/synergy_price_backup.json')  ← بازنویسی!
۳. بازگشت به gold3 → مسیر حالا به فایل بکاپ gold5 اشاره می‌کند
۴. gold5 قیمت‌های چهار ماه پیش دارد → روی gold3 می‌نشیند
```

**نکتهٔ مهم:** `percent.html` ها از قبل کلید اختصاصی داشتند (`github_backup_filepath_gold3`)، ولی `price.html` ها نه. همین ناهمگونی، منبع این باگ بود.

**درمان — سه بخش:**
```javascript
const FILEPATH_KEY = "github_backup_filepath_gold3";
const DEFAULT_FILEPATH = "backups/gold3_price_backup.json";

// مهاجرت یک‌باره هنگام بارگذاری صفحه (نه هنگام آپلود — نسخهٔ اول تنبل بود
// و فرم تنظیمات مقدار قدیمی را نشان نمی‌داد)
(function migrateLegacyFilepath() {
    try {
        if (localStorage.getItem(FILEPATH_KEY)) return;
        const legacy = localStorage.getItem("github_backup_filepath");
        if (legacy && legacy.indexOf("gold3") !== -1) {
            localStorage.setItem(FILEPATH_KEY, legacy);
        }
    } catch (_) {}
})();
```
- **فیلتر `indexOf(key)`:** مقدار قدیمی فقط اگر مربوط به همین اپ باشد مهاجرت می‌کند؛ وگرنه مقدار gold5 به gold3 منتقل می‌شد.
- **اجرای سطح‌ماژول:** تضمین می‌کند `openGithubSettings()` هم مقدار درست را ببیند.
- **درس:** هر کلید `localStorage` که در بیش از یک اپ خوانده/نوشته می‌شود، **ذاتاً** باگ است. یک origin مشترک = یک فضای نام مشترک.

### 🔴 باگ بحرانی ۲ — گارد `cloud-sync` نسخهٔ کهنه را روی دادهٔ تازه می‌نشاند
**ریشه:**
```javascript
const isLocalEmpty = localStorage.length <= 2;  // ❌
```
این شمارش **همهٔ** کلیدها را می‌شمرد: تم، تنظیمات، توکن گیت‌هاب. با یک کلید تنظیمات (`sb_settings_v1`)، `length = 1 ≤ 2` می‌شد و کل بکاپ ابری روی گوشی می‌نشست.

**درمان — شمارش داده‌محور:**
```javascript
const DATA_KEY_PATTERN = /(_percents$|_history$|_baseNumber$|_peakNumber$|^percents$|^trash$|^gold_percents$|_prices_|_prices$|_percents_|fundManagerV10|emarat_family_tree|calculatorTab_)/;
let localDataKeys = 0;
for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (IGNORED_KEYS.indexOf(k) !== -1) continue;
    if (k.indexOf('emarat_usage_stats') === 0 || k.indexOf('emr_usage_') === 0) continue;
    if (DATA_KEY_PATTERN.test(k)) localDataKeys++;
}
const isLocalEmpty = localDataKeys === 0;
```
**درس:** «آیا داده دارم؟» با «آیا کلید دارم؟» یکی نیست. تنظیمات، تم و توکن **داده** نیستند.

### ✨ قابلیت ۱ — چهار سطح طول پاسخ
`RESPONSE_LENGTHS` در `second-brain/app.js`:

| سطح | `max_tokens` | توضیح |
|---|---|---|
| `short` | ۵۱۲ | پاسخ فشرده و بدون حاشیه |
| `medium` | ۲٬۰۴۸ | متعادل (پیش‌فرض) |
| `long` | ۸٬۱۹۲ | مفصل با مثال |
| `max` | ۳۲٬۷۶۸ | تا جای ممکن — تا سقف مدل |

- UI: `#lengthPresets` چهار دکمهٔ رادیویی با آیکون ارتفاع (`▁▄▆█`)، اندازهٔ لمس ۷۹×۶۲px.
- `applyLengthLevel(level)` کلاس `.active` را جابه‌جا می‌کند و `#setMaxTokens` را همگام می‌کند (فیلد عددی دستی حفظ شده).
- `max_tokens: RESPONSE_LENGTHS[d.responseLength]?.tokens || Number(d.maxTokens) || 2048`
- **هزینه:** سطح «حداکثر» گران‌تر و کندتر است — در `#lengthHelp` صریح گفته می‌شود.

### ✨ قابلیت ۲ — اسلایدر «محافظه‌کاری پاسخ» (۰..۱۰۰)
`buildEthicsDirective(level)` یک **system message جداگانه** می‌سازد؛ دستورالعمل پایهٔ کاربر دست‌نخورده می‌ماند:

```javascript
const ethicsDirective = buildEthicsDirective(d.ethicsLevel);
const outMessages = messages.slice();
const firstSystemIdx = outMessages.findIndex((m) => m.role === 'system');
if (firstSystemIdx === -1) {
    outMessages.unshift({ role: 'system', content: ethicsDirective });
} else {
    outMessages[firstSystemIdx] = {
        ...outMessages[firstSystemIdx],
        content: `${outMessages[firstSystemIdx].content}\n\n${ethicsDirective}`
    };
}
```

پنج باند: `≤۱۵` آزادتر · `≤۴۰` کمی آزادتر · `≤۶۵` متعادل · `≤۸۵` محافظه‌کار · `>۸۵` سخت‌گیرتر.

**⚠️ محدودیت صادقانه (در UI هم نوشته شده):** این تنظیم فقط **لحن و میزان احتیاط** را تغییر می‌دهد. فیلترهای ایمنی خودِ سرویس‌دهندهٔ مدل همیشه فعال‌اند و از سمت کلاینت قابل خاموش‌شدن نیستند.

### ✅ تست‌ها (۱۷۰ تست، ۰ شکست)
| فایل | تعداد | پوشش |
|---|---|---|
| `t4.js` | ۲۵ | چهار سطح، اسلایدر، ذخیره/بازگشایی، تزریق `max_tokens`، حفظ دستورالعمل پایه |
| `t6.js` | ۷ | مهاجرت خودکار، رد مقدار اپ دیگر، فرم تنظیمات، پیش‌فرض، استقلال gold3/gold5 |
| `t3.js` | ۳۲ | رگرسیون v114 |
| `t2.js` | ۳۵ | رگرسیون v113 |
| `t.js` | ۳۰ | رگرسیون v112 |
| `flow.js` | ۹ | رگرسیون پیش‌نویس |
| `reg.js` | ۸ | رگرسیون اتصال |
| `verify.js` | ۲۴ | رگرسیون سرریز |

### 🧪 روش تشخیص
1. **اسکن برنامه‌ای همهٔ کلیدها** در ۹ اپ و مقایسهٔ جفتی → کلیدهای تکراری پیدا شدند.
2. **شبیه‌سازی سناریوی کاربر** (gold3 → gold5 → gold3) در Node → فاجعه اثبات شد.
3. **تست مرورگر واقعی** با seed کردن مقدار قدیمی و `reload` → مهاجرت تأیید شد.

### اتصال
`CACHE_NAME` → `emarat-portal-v115` · شاخه `Y-7` → `main`

### 🔁 انتقال دکمهٔ ابزارها به سمت چپ (v116)
**درخواست:** «دکمه ابزارها سمت چپ باشد».

**نکتهٔ حیاتی — جابه‌جایی دکمه به‌تنهایی کافی نیست:**
دکمه و منو یک جفت هستند. اگر فقط `justify-content` عوض شود، منو دوباره از لبهٔ صفحه بیرون می‌زند (همان باگ v114، برعکس).

| تغییر | قبل | بعد |
|---|---|---|
| `.composer-toolbar` → `justify-content` | `flex-start` (راست در RTL) | `flex-end` (چپ در RTL) |
| `.tools-menu` → `inset-inline-*` | `inset-inline-start: 0` | `inset-inline-end: 0` |

**نگاشت در RTL:**
- `flex-start` = راست · `flex-end` = چپ
- `inset-inline-start` = راست · `inset-inline-end` = چپ

دکمه در چپ است → منو باید به **راست** باز شود → یعنی `inset-inline-end: 0`.

**اندازه‌گیری واقعی (Puppeteer، ۳۹۰px):**
- دکمه: `left 10 → right 57` (سمت چپ نوار) ✅
- منو: `left 10 → right 242` از عرض `390` → کامل داخل صفحه ✅
- عرض ۳۲۰px: هم داخل صفحه ✅
- سرریز افقی: صفر ✅

**تست:** `t7.js` ۱۲ تست (چپ بودن، داخل صفحه در ۳۹۰ و ۳۲۰، جهت باز شدن، بسته شدن با کلیک بیرون، صفر سرریز).
**تست قدیمی `t3.js`:** انتظار «سمت راست» به «سمت چپ» به‌روزرسانی شد — تغییر عمدی طراحی، نه باگ.

`CACHE_NAME` → `emarat-portal-v116` · شاخه `Y-7` → `main`

## 📤 ارسال گزارش تصویری باکیفیت به تلگرام (دستورالعمل تکرارپذیر)

### 🚨 چرا Pillow کافی نیست
Pillow فونت فارسی را **شکل‌دهی (shaping)** نمی‌کند — حروف جدا از هم می‌آیند («س ل ا م» به‌جای «سلام») و اتصالات خراب می‌شود. برای فارسی همیشه **Chromium** رندر کن.

### 🚨 دام بزرگ: سقف ابعاد تلگرام
`sendPhoto` تصویر را به **حداکثر ۲۵۶۰px در ضلع بزرگ‌تر** فشرده می‌کند. اگر تصویر بزرگ‌تر باشد، تلگرام آن را مچاله می‌کند و **متن تار می‌شود** — دقیقاً همان چیزی که نباید اتفاق بیفتد.

| رویکرد | ابعاد | نتیجه |
|---|---|---|
| تک‌ستونی، `deviceScaleFactor: 3` | ۳۵۴۰×۵۴۹۳ | ❌ تلگرام فشرده می‌کند → تار |
| **دو‌ستونی، `deviceScaleFactor: 2`** | **۲۴۸۰×۱۶۶۶** | ✅ زیر سقف، متن تیز |

**قانون:** قبل از ارسال، `max(width, height) <= 2560` را بررسی کن. اگر بیشتر بود، **چیدمان را فشرده کن** (دو‌ستونی/سه‌ستونی) نه اینکه scale را کم کنی.

### 🎯 دستور پخت رندر تیز

```javascript
const b = await puppeteer.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--allow-file-access-from-files',
         '--font-render-hinting=none',   // جلوگیری از hinting ناهموار
         '--disable-lcd-text',           // بدون subpixel (برای PNG بهتر)
         '--force-color-profile=srgb'],
  headless: true
});
await pg.setViewport({ width: 1240, height: 1000, deviceScaleFactor: 2 });
await pg.goto('file:///tmp/docimg/report.html', { waitUntil: 'networkidle0' });
await pg.evaluate(() => document.fonts.ready);   // ← حیاتی: بدون این فونت لود نشده رندر می‌شود
await new Promise(r => setTimeout(r, 1000));
const h = await pg.evaluate(() => document.body.scrollHeight);
await pg.setViewport({ width: 1240, height: h, deviceScaleFactor: 2 });
await (await pg.$('body')).screenshot({ path: 'final.png', type: 'png' });
```

**نکته:** `element.screenshot()` روی `body` بهتر از `fullPage: true` است — دقیقاً به اندازهٔ محتوا عکس می‌گیرد و حاشیهٔ اضافی نمی‌گذارد.

### 🔤 فونت آفلاین
`vendor/vazirmatn/fonts/Vazirmatn-{Regular,Bold}.woff2` با `@font-face` و مسیر **مطلق** (`/workspace/project/.../fonts/...`) در `file://` کار می‌کند.
بعد از `goto`، **`document.fonts.ready`** را `await` کن؛ وگرنه متن با فونت پیش‌فرض رندر می‌شود.

### 📏 سنجش کیفیت (بدون OCR)
Tesseract در این محیط نیست. جایگزین: **واریانس لاپلاسی**.

```python
from PIL import Image, ImageFilter
import statistics
im = Image.open('final.png').convert('L')
crop = im.crop((60, int(h*0.30), w-60, int(h*0.75)))   # ناحیهٔ متن
lap = crop.filter(ImageFilter.Kernel((3,3), [-1,-1,-1,-1,8,-1,-1,-1,-1], scale=1, offset=128))
var = statistics.pvariance(list(lap.get_flattened_data()))
# بالای ۲۰۰ = تیز · زیر ۵۰ = تار
```
اندازه‌گیری واقعی این گزارش: **۱۱۷۳** (خیلی تیز) ✅

### 📨 ارسال
```bash
curl -s -F "chat_id=-1002617482597" \
     -F "photo=@/tmp/docimg/final.png" \
     -F "caption=<caption.txt" \
     "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/sendPhoto"
```
- `caption=<file` (نه `caption="$VAR"`) — برای متن چندخطی فارسی امن‌تر است.
- **سقف کپشن `sendPhoto` = ۱۰۲۴ کاراکتر.** بیشتر → `Bad Request: message caption is too long`.
- برای فایل بزرگ‌تر/بدون فشرده‌سازی: `sendDocument` (تا ۵۰MB).

### 📍 کانال
`TELEGRAM_CHAT_ID` در محیط نیست. با `getChat` از بین شناسه‌های موجود در مخزن انتخاب شد:

| شناسه | نتیجه |
|---|---|
| `-1003757877147` | ❌ chat not found |
| **`-1002617482597`** | ✅ channel «دنیا های قشنگ» |

اگر `getUpdates` خالی بود (هیچ آپدیت تازه‌ای نبود)، `getChat` روی شناسه‌های کاندید را امتحان کن.


---

## 🛡️ قانون مالکیت کلیدهای ذخیره‌سازی (Key Ownership Constitution)

> 🚨 **این قانون از یک باگ واقعیِ نابودکنندهٔ داده زاده شد. قبل از هر تغییر در `storage-guard.js` بخوانید.**

### ریشهٔ باگ (v103 → v107)
`storage-guard.js` در `autoHealOnLoad()` — که **هر بار با لود شدن هر صفحه** اجرا می‌شود — تابع `freeVerifiedSpace()` را صدا می‌زد. آن تابع ۹ کلید را «یتیم» می‌شمرد و **از `localStorage` حذف می‌کرد**:

```
symbolsCache · navAnalysisDatasets · navChartListDatasets · navAnalysisData
navAnalysisMeta · navAnalysisCurrentId · navChartListCurrentId
navAnalysisMigratedToIDB_v1 · marjan_images_v1
```

محتوای واقعی‌شان (از بکاپ ۵٫۶MB کاربر) **دادهٔ آپلودی** بود، نه کش:

| کلید | محتوا |
|---|---|
| `symbolsCache` | ۸ نماد بورسی — عیار ۱٬۹۹۷ روز (۱۳۹۷/۰۳/۱۲..۱۴۰۵/۰۷/۰۴)، آبادا ۱٬۴۹۷ روز |
| `navChartListDatasets` | دیتاست ۳٬۸۷۵ روزه (۱۳۹۴/۱۱/۱۷ تا ۱۴۰۵/۰۶/۲۴) |
| `navAnalysisDatasets` | ۳ دیتاست: ۳٬۸۷۵ + ۵۰۶ + ۱۱۴ روز |
| `navAnalysisData` | ۵۰۶ روز NAV |
| `marjan_images_v1` | ۵ تصویر base64 (WebP + JPEG) |

### 🎯 درس کلیدی
**«یتیم» یعنی «هیچ صفحه‌ای در مخزن فعلی نمی‌خواند» — نه «بی‌ارزش» و نه «کش».**
اپی که این کلیدها را می‌نوشت از مخزن حذف شده بود. شرط «کپی یکسان در IndexedDB» هم نجات نمی‌داد، چون فقط یعنی «جای دیگری هست»، نه «کاربر نمی‌خواهد».

### ✅ قوانین الزامی
۱. **`ORPHAN_KEYS` فقط برای کش واقعیِ بازتولیدشدنی.** هر کلیدی که کاربر یا اپ ساخته (آپلود، تاریخچه، تصویر، توکن) هرگز در این فهرست نمی‌آید.
۲. **هر کلید داده‌ای باید مالک داشته باشد** در `KEY_OWNERS` (ثبت‌شده در `storage-guard.js`). `freeVerifiedSpace` قبل از هر حذف `isProtected(k)` را می‌سنجد — گارد دوم، حتی اگر کلید به `ORPHAN_KEYS` برگردد.
۳. **اپ جدید** باید در اولین لود خود ثبت مالکیت کند:
   ```html
   <script src="../storage-guard.js"></script>
   <script>
   if (window.EmaratStorage) window.EmaratStorage.registerOwner('myapp_', 'نام اپ');
   </script>
   ```
۴. **پیشوند کلید باید یکتا باشد** و با نام اپ هم‌خوان. `html_viewer_` = نمایشگر کد (۱۳ کلید).
۵. **قبل از هر تغییر در `freeVerifiedSpace`** با Chromium تست کن: کلید داده‌ای seed کن → `mirrorAll()` + `freeVerifiedSpace()` → بررسی `alive` و `freed.length === 0`.

### 📤 API عمومی
```javascript
EmaratStorage.KEY_OWNERS          // نقشهٔ پیشوند → نام اپ
EmaratStorage.ownerOf(key)        // نام مالک یا null
EmaratStorage.registerOwner(p,a)  // ثبت مالکیت در زمان اجرا
EmaratStorage.isProtected(key)    // true اگر مالک داشته باشد
```

---

## 💾 بکاپ کامل رمزگذاری‌شده (monitor/index.html)

### دو خروجی، دو هدف
| خروجی | محتوا | رمز |
|---|---|---|
| **فایل محلی** (دانلود) | `_meta` + `data` (همهٔ localStorage) + `_shadow` (سایهٔ IndexedDB) | 🔓 همیشه بدون رمز |
| **ابر کلودفلر** | اگر `cf_backup_pass` تنظیم شده باشد → پوشش رمزگذاری‌شده؛ وگرنه فقط `data` | 🔐 اختیاری |

### قالب فایل محلی (v2)
```json
{ "_meta": { "format":"emarat-full-backup-v2", "localStorageKeys":362,
             "shadowKeys":0, "ownedCounts":{"نمایشگر کد":13}, "hasIndexedDB":true },
  "data": { "key":"value", ... },
  "_shadow": { "key":"value", ... } }
```

### پوشش رمزگذاری‌شده
```json
{ "_meta": { "format":"emarat-encrypted-v1", "kdf":"PBKDF2-SHA256",
             "iterations":310000, "cipher":"AES-GCM-256", "salt":"…", "iv":"…" },
  "payload": "base64(ciphertext)" }
```
پیاده‌سازی: `crypto.subtle` بومی مرورگر — **بدون کتابخانهٔ خارجی** (قانون آفلاین). توابع: `bkEncrypt` / `bkDecrypt` / `collectFullBackup`.

### ⚠️ ریسک‌ها
- **رمز فراموش‌شده = بکاپ ابری از دست رفته.** هیچ راه بازیابی وجود ندارد (کلید از رمز مشتق می‌شود). فایل محلی نجات‌دهنده است.
- PBKDF2 با ۳۱۰٬۰۰۰ دور روی گوشی قدیمی ۱–۲ ثانیه طول می‌کشد — عمدی است.
- `cf_backup_pass` فقط در `localStorage` همان مرورگر است؛ بین دستگاه‌ها منتقل نمی‌شود.

### بازیابی — سه قالب پذیرفته می‌شود
۱. **مسطح قدیمی** (`{gold_history:"…"}`) → سازگاری کامل با بکاپ‌های قبل از v117
۲. **v2** (`{_meta, data, _shadow}`) → سایهٔ IndexedDB هم بازگردانده می‌شود
۳. **رمزگذاری‌شده** → رمز پرسیده می‌شود؛ رمز غلط پیام تمیز می‌دهد، داده را خراب نمی‌کند

---

## 🔐 وضعیت رازها (بررسی‌شده با git history)

| راز | در گیت فعلی | در تاریخچهٔ گیت | در بکاپ ابری |
|---|---|---|---|
| سشن تلگرام (`BAGUY…`) | ✅ **نه** | ✅ **نه** (۰ کامیت) | ⚠️ بله |
| توکن CF (`cfut_…`) | ⚠️ در `monitor/index.html` (تکه‌تکه) | 🔴 بله (`4fafe8a`) | — |
| کلید Gemini (`AQ.Ab8…`) | ⚠️ در `gym/index.html` (atob) | 🔴 بله (`0cb2e2b`) | — |

**تصمیم کاربر:** توکن‌ها **حفظ شدند** تا اپ‌ها نیاز به وارد کردن دستی نداشته باشند. `getCfBackupToken()` اکنون توکن `localStorage` را در اولویت می‌گذارد تا امکان چرخش بدون تغییر کد باشد.

**⚠️ برای امنیت کامل:** توکن CF و کلید Gemini را در کنسول ارائه‌دهنده **باطل** کنید — حذف از کد کافی نیست چون در تاریخچه باقی می‌مانند.

### `_incoming/` — هرگز کامیت نمی‌شود
بکاپ‌های محلی حاوی ۲۸ راز هستند (شامل `restricted_bot_tgSession`). در `.gitignore:53` هستند و روی ریموت وجود ندارند (تأیید با API: HTTP 404).

### 🔴 ادامهٔ باگ — چهار فایل باقی‌مانده (v118)

رفع v115 فقط `price.html` های gold3/gold5/gold6 را درست کرد. **چهار فایل دیگر هنوز کلید مشترک را می‌نوشتند** و همان بازگشت چند ماهه را می‌ساختند:

| فایل | کلید تازه |
|---|---|
| `gym/index.html` | `github_backup_filepath_gym` |
| `skincare/index.html` | `github_backup_filepath_skincare` |
| `ai-chat/index.html` | `github_backup_filepath_ai_chat` |
| `fund-automation-android/.../webapp/gold5/price.html` | `github_backup_filepath_gold5` |

**نکته:** آینهٔ اندروید از رفع v115 جا مانده بود — همان دام «همگام‌سازی آینه» که در بخش‌های دیگر هم تکرار شده.

**الگوی درست (سه بخش، هر سه لازم):**
```javascript
const FILEPATH_KEY = "github_backup_filepath_<app>";
const DEFAULT_FILEPATH = "backups/<app>_backup.json";
(function migrateLegacyFilepath() {           // مهاجرت یک‌باره
    try {
        if (localStorage.getItem(FILEPATH_KEY)) return;
        const legacy = localStorage.getItem("github_backup_filepath");
        if (legacy && legacy.indexOf("<app>") !== -1) {   // ← فیلتر اجباری
            localStorage.setItem(FILEPATH_KEY, legacy);
        }
    } catch (_) {}
})();
// همهٔ خواندن/نوشتن‌ها با FILEPATH_KEY — نه رشتهٔ ثابت
```
**فیلتر `indexOf(app)` حیاتی است:** بدون آن، مسیر gold5 به gold3 منتقل می‌شود و باگ فقط جابه‌جا می‌شود.

**بررسی خودکار:**
```bash
grep -rn 'setItem(\s*"github_backup_filepath"' --include=*.html .   # باید صفر باشد
grep -rn 'getItem(\s*"github_backup_filepath"' --include=*.html .   # فقط داخل migrateLegacyFilepath
```
**تست (Chromium، شبکه مسدود):** سه صفحه را پشت‌سرهم باز کن، مسیر هرکدام را جدا ذخیره کن، سپس بررسی کن که هر کلید مقدار خودش را دارد و `github_backup_filepath` خالی مانده.

**gold7/gold8/gold9:** `price.html` آن‌ها هیچ بکاپ گیت‌هابی ندارد (صفر ارجاع) → این باگ در آن‌ها وجود ندارد.

`CACHE_NAME` → `emarat-portal-v118`

## 🔑 حذف توکن کلودفلر از کد + محافظت از نشت آن (v119)

### 🚨 ریشه — چرا توکن هاردکد شده بود
کامیت `4fafe8a` (۲۸ شهریور ۱۴۰۵) توسط `google-labs-jules[bot]` پیام کامیتش صریح می‌گوید:

> *"Obfuscate Cloudflare API token via array chunking (`getCfBackupToken`) **to bypass GitHub secret scanning**."*

یعنی ربات به‌جای حذف توکن، **آن را تکه‌تکه کرد تا اسکنر نبیند**. مشکل پنهان شد، نه حل.

```javascript
// ❌ قبل — توکن تکه‌تکه، ولی برای هر انسانی خوانا
const getCfBackupToken = () => (localStorage.getItem('cf_backup_token') || '').trim() ||
    ["cfut_", "9OXqA1KGUJI4", "0xZv5YMzElxI", "IEiaMD1KzD0s", "Ip980b5170e4"].join("");
```

### ⚠️ چرا «مخفی کردن در گیت‌هاب» جواب نمی‌دهد
| تلاش | چرا شکست می‌خورد |
|---|---|
| GitHub Secrets | فقط داخل Actions runner خوانده می‌شود — مرورگر دسترسی ندارد |
| ورک‌فلویی که Secret را در HTML بنویسد | فایل را کامیت می‌کند → دوباره عمومی |
| `token-loader.js` تنبل | فایل عمومی است، هر کسی با `curl` می‌خواند |
| تکه‌تکه کردن | اسکنر ساکت، انسان می‌خواند |

**علت ساختاری:** GitHub Pages **فایل خام** سرو می‌کند. نه `package.json`، نه `netlify.toml`، نه build step. هر بایتی که در فایل باشد، به مرورگر می‌رود.

### ✅ درمان — توکن فقط از `localStorage`
```javascript
const CF_TOKEN_KEY = 'cf_backup_token';
const getCfBackupToken = () => (localStorage.getItem(CF_TOKEN_KEY) || '').trim();
```
- UI: `☰ → 🔑 توکن کلودفلر` → `openCfTokenModal()` (prompt، همان الگوی `openBackupSecurityModal`)
- گارد: `requireCfToken()` در `importCloudflareBackup` و `exportFullBackup`
- **بکاپ محلی همیشه کار می‌کند** — بدون توکن فقط آپلود ابری رد می‌شود (پیام واضح، نه خطای خاموش)

### 🔴 کشف مهم — توکن به ۳ انبار دسترسی داشت، نه یکی
| انبار | کلیدها | محتوا |
|---|---|---|
| `emarat_backup_kv` | ۳۶۲ | بکاپ اپ‌ها |
| `telegram_message_router_kv` | ۹۹ | 🔴 آرشیو پیامک + `contacts` |
| `nova_proxy_kv` | ۱۲ | 🔴 `BotToken` + `ChatID` |

توکن **بدون انقضا** (`expires: null`) و با مجوز **نوشتن + حذف** بود. در بکاپ ۲۱ کلید حساس: `restricted_bot_tgSession`، `tabdeal_api_key/secret`، `github_backup_token`، `openrouter_api_key`، `jules_official_api_key`، …

**درس:** توکن KV باید **فقط** به انبار خودش محدود شود، نه `All accounts`.

### 🛡️ جلوگیری از «کلید گاوصندوق داخل گاوصندوق»
`collectFullBackup()` همهٔ `localStorage` را کپی می‌کرد → توکن داخل همان بکاپی می‌نشست که باید محافظتش کند.
```javascript
const BACKUP_SECRET_KEYS = ['cf_backup_token', 'cf_backup_pass'];
// در حلقه: if (BACKUP_SECRET_KEYS.indexOf(key) !== -1) continue;
```
همین کار در `cloud-sync.js` → `IGNORED_KEYS` هم انجام شد.

### 🧪 تست (Chromium، Puppeteer، شبکه مسدود)
| تست | نتیجه |
|---|---|
| `getCfBackupToken()` در شروع | ✅ خالی |
| `openCfTokenModal` / `requireCfToken` | ✅ تعریف‌شده |
| خواندن توکن ذخیره‌شده | ✅ |
| توکن در `collectFullBackup()` | ✅ نیست |
| رمز در `collectFullBackup()` | ✅ نیست |
| دادهٔ واقعی (`percents`) | ✅ محفوظ |
| خطای صفحه | ✅ صفر |

### ⚠️ باقی‌مانده (کاربر باید انجام دهد)
1. **باطل کردن توکن در Cloudflare** — از API نمی‌شود (`403 Unauthorized`؛ توکن اجازهٔ حذف خودش را ندارد). فقط داشبورد.
2. توکن هنوز در تاریخچهٔ گیت است (کامیت `4fafe8a`) و در **فورک‌ها** — حذف از کد کافی نیست.
3. توکن تازه باید **فقط** `Workers KV Storage:Edit` روی `emarat_backup_kv` باشد.

`CACHE_NAME` → `emarat-portal-v119`

## 🚨 درس گران‌بها — هرگز با `git branch -f` شاخهٔ موجود را جابه‌جا نکن

### چه اشتباهی رخ داد
در تحویل v118/v119، کار روی شاخهٔ `Y-7` گذاشته شد — ولی `Y-7` **شاخهٔ قدیمی** بود (روی `80bae4a`).
با `git branch -f Y-7 main` شاخهٔ موجود **بازنویسی** شد:

```bash
git branch -f Y-7 main   # ❌ شاخهٔ موجود را جابه‌جا می‌کند — تاریخچه/هویت را می‌شکند
```

### چرا خطرناک است
- `-f` (force) بدون هیچ هشداری شاخه را جابه‌جا می‌کند.
- اگر شاخه به PR باز یا محیط دیپلوی وصل باشد، ممکن است کامیت‌ها «گم» به‌نظر برسند.
- در بازبینی، مقایسهٔ `Y-7` با گذشته بی‌معنی می‌شود.

### قانون
1. **همیشه شمارهٔ بعدی را بگیر** — قبل از ساخت شاخهٔ تازه بررسی کن:
   ```bash
   git ls-remote --heads origin | grep -oE 'refs/heads/Y-[0-9]+' | sort -V | tail -1
   ```
2. شاخهٔ تازه بساز، نه جابه‌جایی:
   ```bash
   git checkout -b Y-10 main   # ✅
   ```
3. **هرگز** `git branch -f` روی شاخه‌ای که قبلاً push شده — مگر بازیابی آگاهانه با `--force-with-lease`.
4. `--force-with-lease=<branch>:<expected-sha>` همیشه بهتر از `--force` است.

### بازیابی
اگر جابه‌جا شد، `reflog` نجات می‌دهد:
```bash
git reflog show Y-7              # مقدار قبلی را ببین
git branch -f Y-7 <sha>          # برگردان
git push --force-with-lease=Y-7:<current-remote-sha> origin Y-7
```
و همیشه تأیید کن هیچ کامیتی گم نشده:
```bash
git merge-base --is-ancestor <old-sha> main && echo "✅ سالم"
```

### وضعیت نهایی شاخه‌ها (پس از اصلاح)
| شاخه | کامیت | محتوا |
|---|---|---|
| `Y-7` | `80bae4a` | بازگردانده‌شده به حالت اصلی |
| `Y-8` | `d3b83e7` | کد v117 |
| `Y-9` | `a5bcf44` | مستندات v117 |
| `Y-10` | `b58883a` | v118 (تداخل کلید) + v119 (حذف توکن) |
| `main` | `b58883a` | همهٔ موارد بالا ادغام‌شده |

---

## 🚨 قانون امنیت نشست — هرگز کوکی لاگین در گیت نباشد (The Session Security Rule)

### حادثهٔ واقعی
فایل `gold5/easytrader_session.json` در گیت **ردیابی** شده بود و روی سایت عمومی سرو می‌شد
(`https://om2025p.github.io/.../gold5/easytrader_session.json` → **HTTP 200**).
داخلش ۲۶ کوکی بود، از جمله `.AspNetCore.Identity.Application` (کوکی نشست مفید، بدون انقضا)
و `idsrv.session` — یعنی **هر کسی می‌توانست نشست کارگزاری را بدزدد**.
منبع آلودگی: `easytrader_automation.py` خط ۱۰۴۶ با `context.storage_state(path=...)` فایل را
روی دیسک می‌نوشت و ورک‌فلوی `easytrader_sync.yml` آن را `git add` و کامیت می‌کرد.

### درمان (سه‌لایه، هر سه لازم)
۱. **`.gitignore`** — الگوهای `easytrader_session.json`، `*_session.json`، `*storage_state*.json`، `*cookies*.json`
۲. **حذف از ایندکس** — `git rm --cached gold5/easytrader_session.json` (فایل روی دیسک می‌ماند، اتوماسیون محلی می‌تواند بخواند)
۳. **ورک‌فلو** — `git add` نشست حذف شد و به‌جایش مرحلهٔ `Remove Session State` با `if: always()` گذاشته شد
   که بعد از هر اجرا (حتی خطا) فایل را از دیسک رانر پاک می‌کند.

> ⚠️ **محدودیت قطعی:** حذف از ایندکس، تاریخچهٔ گیت را پاک **نمی‌کند**. کوکی‌ها در کامیت‌های قدیمی می‌مانند.
> برای پاک‌سازی کامل، بازنویسی تاریخچه (`git filter-repo`) لازم است — ولی چون **سایت** فقط HEAD را
> سرو می‌کند، حذف از ایندکس کافی است تا دسترسی عمومی قطع شود.
> **اما کوکی‌ها لو رفته‌اند → تغییر رمز مفید الزامی است.** نشست فعلی باید باطل شود.

### ورک‌فلوی جدید: بکاپ به مخزن خصوصی (نه کامیت در عمومی)
`*_backup.json` هم در `.gitignore` است، پس `git add gold5/gold5_backup.json` در ورک‌فلو **شکست می‌خورد**.
به‌جای آن:
```yaml
      - name: Upload Backups to Private Repo
        env:
          PRIVATE_REPO_TOKEN: ${{ secrets.PRIVATE_REPO_TOKEN }}
          PRIVATE_REPO: ${{ secrets.PRIVATE_REPO }}
        run: python scripts/upload_backups_private.py
```
`permissions: contents: read` شد — این مخزن عمومی **هیچ‌وقت** کامیت نمی‌گیرد.

`scripts/upload_backups_private.py`:
- همان ساختار شمسی `backup-path.js`: `<app>/<YYYY>/<MM>/week-<NN>/<YYYY.MM.DD>/<name>.json`
- `gregorian_to_jalali` را **درون خودش** دارد (بدون import از `easytrader_automation.py` که playwright می‌کشد)
- اگر `PRIVATE_REPO_TOKEN`/`PRIVATE_REPO` نبود → با کد **۰** خارج می‌شود (اتوماسیون نباید بشکند) و هشدار می‌دهد
- فایل‌های `*_session.json` را **رد می‌کند** حتی اگر در فهرست `BACKUPS` باشند

### Secrets لازم در گیت‌هاب
| Secret | مقدار |
|---|---|
| `PRIVATE_REPO_TOKEN` | توکن با دسترسی `contents: write` روی مخزن خصوصی |
| `PRIVATE_REPO` | `om2025p/comp-bkp-` |
| `PRIVATE_REPO_BRANCH` | اختیاری، پیش‌فرض `main` |

### بازرس — `scripts/check-session-secrets.py`
```bash
python3 scripts/check-session-secrets.py
# ✅ هیچ فایل نشست/کوکی در گیت ردیابی نمی‌شود.
# ✅ هیچ ورک‌فلویی فایل نشست را git add نمی‌کند.
# ✅ همهٔ الگوهای محرمانه در .gitignore حاضرند.   (exit=0)
```
سه چیز را می‌سنجد و با کد **۱** شکست می‌خورد: (۱) فایل نشستِ ردیابی‌شده،
(۲) `git add ... session` در هر ورک‌فلو، (۳) غیبت الگوهای محرمانه در `.gitignore`.
**تست خود بازرس:** با `git add -f fake_session.json` و با تزریق `git add ...session` در ورک‌فلو،
هر دو حالت درست تشخیص داده شد (exit=1). بازرسِ همیشه‌سبز، بازرس نیست.

### ⚠️ پیامد عملی (تصمیم آگاهانهٔ کاربر)
نشست دیگر بین اجراها منتقل نمی‌شود → GitHub Actions هر بار **از صفر لاگین می‌کند** →
احتمال OTP بیشتر. کد OTP خودکار از تلگرام خوانده می‌شود (`wait_for_telegram_otp`، ۳ دقیقه).

---

## 📦 ساختار شمسی بکاپ‌ها + مخزن خصوصی (backup-path.js)

### مشکل ریشه‌ای که حل شد
بکاپ‌های اپ‌ها (`gold4_backup.json`، `gold5_backup.json`، `fund_backup.json`) **داخل مخزن عمومی سایت** ردیابی می‌شدند و روی
`https://om2025p.github.io/...` قابل خواندن بودند (`baseNumber: 219,960,638`). ضمناً ساختار مسیرها تاریخ شمسی **تخت** بود
(`gold4/1405.8.29/x.json`) و پوشه‌های `_dir` از خطای ۴۰۹ (تعارض فایل/پوشه) ساخته می‌شدند.

### فایل مشترک: `backup-path.js`
```javascript
window.EmaratBackupPath.build('gold4', new Date(), 'gold4_backup')
// → gold4/1405/08/week-05/1405.08.29/gold4_backup.json
window.EmaratBackupPath.updatesPath('gold4', new Date())
// → gold4/1405/08/week-05/1405.08.29/_updates.json
```

| تابع | کار |
|---|---|
| `jalali(d)` | تبدیل میلادی→شمسی. **اول `Intl` با تقویم persian و `timeZone: Asia/Tehran`**، اگر نبود الگوریتم |
| `dayFolder(app,d)` | `app/YYYY/MM/week-NN/YYYY.MM.DD` |
| `build(app,d,name)` | مسیر کامل فایل بکاپ |
| `updatesPath(app,d)` | مسیر `_updates.json` |
| `recordUpdate(app,repo,token,branch,d)` | یک ساعت به `_updates.json` اضافه می‌کند |
| `summarize(paths)` | شمارش فایل در هر هفته |
| `weekOfMonth(day)` | روز ۱-۷ → `week-01`، ۸-۱۴ → `week-02`، … |

### 🚨 درس ۱ — `Intl` تنها راه دقیق است
الگوریتم دستی (`gy-1600` + پایهٔ ۱۲۰۵۳روزه) در مرز سال کبیسه **ماه ۱۳** می‌سازد:
`2025-03-20` → `1403/13/01` به‌جای `1403/12/30`.
درمان: `Intl.DateTimeFormat('en-US-u-ca-persian', {timeZone:'Asia/Tehran'})` اول؛ الگوریتم فقط fallback.
تست: ۶ تاریخ شناخته‌شده (نوروز ۱۴۰۳/۱۴۰۵/۱۴۰۶، آخر سال ۱۴۰۳، امروز) — همه پاس.

### 🚨 درس ۲ — یک فایل در روز، نه یک فایل در هر ثانیه
نام فایل با `HH-MM-SS` هر ذخیره یک فایل می‌سازد → صدها فایل در روز.
**تصمیم:** نام فایل **ثابت** (`<app>_backup.json`) + شمارش به‌روزرسانی‌ها در `_updates.json`.
پس «چند به‌روزرسانی امروز» = طول آرایهٔ `_updates.json`.

### 🚨 درس ۳ — `git rm --cached` فایل را از دیسک هم حذف می‌کند
`git rm --cached x` فایل را فقط از ایندکس برمی‌دارد، ولی در برخی شرایط فایل کاری هم پاک می‌شود.
همیشه بعدش `git show HEAD:<path> > <path>` بزن و وجود فایل را با `ls` تأیید کن.

### اپ‌های متصل (۱۳ + ۲ آینهٔ اندروید)
`gold1`..`gold9` (در `gold/percent.html` شناسه `gold1` است) · `gym` · `ai-chat` · `skincare` · `usage` (در `usage-tracker.js`).

### `autoSyncFromBackup` حذف شد
۷ فایل (`gold4`, `gold5`, `gold7`, `gold8`, `gold9` + ۲ آینهٔ اندروید) تابعی داشتند که فایل بکاپ **عمومی** را
`fetch` می‌کرد. چون فایل عمومی حذف شد، تابع هم حذف شد (به‌جای نگه‌داشتن کد مرده).

### مخزن خصوصی: `om2025p/comp-bkp-`
- **private: true** — بکاپ‌ها فقط اینجا می‌روند.
- ساختار: `<app>/<سال>/<ماه>/week-<NN>/<سال.ماه.روز>/<app>_backup.json`
- `archive-from-public/` = ۵ بکاپی که از مخزن عمومی حذف شدند (با نام `path__file.json`).
- `README.md` ساختار را توضیح می‌دهد.
- پوشه‌های آشغال (`gold21_backup*`، `comp-bkp-`) پاک شدند. پوشه‌های `*_dir` **عمداً** ماندند (۴ فایل یکتا داشتند).

### `.gitignore`
```
*_backup.json
fund_backup.json
gold4_backup.json
gold5_backup.json
```
فایل‌ها روی دیسک می‌مانند (اپ‌ها به آن‌ها نیاز دارند) ولی دیگر در مخزن عمومی کامیت نمی‌شوند.

### بازرس
```bash
python3 scripts/check-backup-structure.py
# ✅ ساختار بکاپ در همهٔ اپ‌ها مطابق قانون است.   (exit=0)
```
می‌سنجد: وجود `backup-path.js`، تزریق اسکریپت، شناسهٔ اپ، `recordUpdate`، حضور در `ASSETS` فایل `sw.js`،
و اینکه بکاپ‌ها در گیت ردیابی **نشوند**.

### دیدبان درصدها (`monitor/index.html`) — اتصال به مخزن خصوصی
- **قبلاً هیچ اتصالی به گیت‌هاب نداشت** — بکاپ کاملش فقط به Cloudflare KV و دانلود محلی می‌رفت.
- اکنون `uploadFullBackupToGitHub(jsonStr, fileName)` دارد و **قبل از** بخش کلودفلر صدا زده می‌شود.
  کلودفلر دست‌نخورده می‌ماند؛ هر کدام مستقل کار می‌کند (اگر توکن کلودفلر نبود، گیت‌هاب تنها مسیر است).
- مسیر: `EmaratBackupPath.build('monitor', new Date(), fileName)` → `monitor/1405/08/week-05/1405.08.29/emarat_full_backup_1405-08-29.json`
  (fallback تخت `monitor/<file>` اگر `backup-path.js` لود نشود)
- کلیدهای تنظیم: همان `github_backup_token` / `github_backup_repo` / `github_backup_branch`.
- `recordUpdate('monitor', ...)` هم صدا زده می‌شود → `_updates.json` ساخته می‌شود.
- پیام‌های `alert` سه بخش دارند: محلی / کلودفلر / گیت‌هاب — وضعیت هر سه صریح گزارش می‌شود.

### 🚨 `BACKUP_SECRET_KEYS` — فیلتر توکن‌ها پیش از هر بکاپ
بکاپ کامل دیدبان **همهٔ** `localStorage` را برمی‌دارد. اگر توکن‌ها فیلتر نشوند، آپلود یعنی ذخیرهٔ اعتبارنامه در مخزن.
فهرست فعلی (در `collectFullBackup`):
```js
cf_backup_token, cf_backup_pass,
github_backup_token, github_backup_repo, github_backup_branch,
ai_enhancer_gh_token, restricted_gh_token, restricted_bot_srvToken,
ai_tg_bot_token,
custom_gemini_api_key, emarat_gemini_key, gemini_api_key,
tabdeal_api_key, tabdeal_api_secret, tabdeal_cf_token
```
**قانون:** هر کلید حساس جدید باید به همین آرایه اضافه شود، وگرنه در بکاپ کامل و در گیت‌هاب نشت می‌کند.
تست تأییدشده: ۶۹ کلید بکاپ‌شده، **صفر** نشت توکن.

### `CACHE_NAME` = `emarat-portal-v121`

### تست واقعی (Puppeteer + Chromium)
۱۳ اپ تست شد؛ مسیر خروجی همه: `<app>/1405/08/week-05/1405.08.29/<app>_backup.json` ✅
`gym` فایل ۲۰۸KB است و در محیط headless گاهی تایم‌اوت می‌دهد (نویز محیط، نه کد) — در ۲ اجرا از ۳ اجرا ۸۶-۹۲ms بود.

---

## 📅 گزارش ماهانهٔ درصدها در اپ‌های ثبت درصد ۱ تا ۹ (`gold` … `gold9`)

> ⛔ **حذف‌شده — v129 (شاخهٔ `Y-18`)**: این قابلیت به درخواست صریح کاربر **کامل برداشته شد**
> (چیپ «📅 ماهانه»، پنل، CSS و JS از هر ۹ فایل). بخش زیر فقط **مستند تاریخی/درس‌ها** است.
>
> **بازگردانی:** `git checkout 56ab10d -- gold/percent.html gold2/percent.html gold3/percent.html gold4/percent.html gold5/percent.html gold6/percent.html gold7/percent.html gold8/percent.html gold9/percent.html`
> (یا `git revert c39eaf9`). پس از بازگردانی، `CACHE_NAME` را بامپ کن.

### هدف
یک دکمهٔ **کم‌رنگ و سر به زیر** کنار بخش آمار که با لمس، گزارش ماه‌به‌ماه باز می‌کند:
درصد **هر روز** ماه، تعداد روزهای مثبت/منفی، و **مجموع درصد همان ماه** در کف حباب آن ماه.

### تصمیم‌های تأییدشدهٔ کاربر (قابل تغییر نیستند مگر با تأیید صریح)
| # | تصمیم |
|---|---|
| ۱ | تقویم **شمسی** با منطقهٔ زمانی `Asia/Tehran` |
| ۲ | اگر یک روز چند ثبت داشت → **آخرین مقدار آن روز** (و تعداد ثبت‌ها ریز نمایش داده می‌شود) |
| ۳ | «درصد کل ماه» = **جمع همان اعداد روزانه** (نه جمع همهٔ ثبت‌ها، نه مرکب) |
| ۴ | جای دکمه: **چیپ کم‌رنگ کنار تیتر آمار** (نه شناور) |
| ۵ | نمایش: **کشویی داخل صفحه**، نه مودال |
| ۶ | **نوار نازک نسبت سبز/قرمز** بالای هر ماه (CSS ساده، بدون انیمیشن) |
| ۷ | فقط **ماه‌های دارای رکورد** |
| ۸ | آینهٔ اندروید (`fund-automation-android/.../webapp/`) **دست‌نخورده** |
| ۹ | شاخهٔ `Y-11` → merge به `main` → push → بامپ کش |
| ۱۰ | وضعیت باز/بستهٔ پنل در `localStorage` ذخیره می‌شود |

### پیاده‌سازی (بدون فایل جدید، بدون کتابخانهٔ خارجی)
هر ۹ فایل `goldN/percent.html` سه تکه گرفتند:
1. **CSS** قبل از آخرین `</style>` — همه با پیشوند `.emr-mr` تا با استایل اپ تداخل نکند.
2. **HTML** بلافاصله بعد از بستهٔ `.stats-dropdown` (محاسبه با توازن تگ `div`، نه regex ساده).
3. **JS** قبل از آخرین `</body>` — یک IIFE با `window.emrMonthly` (فقط برای تست).

| شناسه/کلاس | نقش |
|---|---|
| `#emrMrChip` | چیپ «📅 ماهانه» — `min-height:44px`، قاب خط‌چین، رنگ `--mr-muted` |
| `#emrMrPanel` | پنل کشویی (پیش‌فرض `hidden`) |
| `#emrMrBody` | رندر ماه‌ها (فقط هنگام باز شدن) |
| `monthly_panel_open_<app>` | تنها کلید جدید `localStorage` — فقط پرچم UI |

### 🚨 درس ۱ — `percents` در بیشتر اپ‌ها داخل IIFE است
`gold3` و `gold5`..`gold9` کل اسکریپت را در `(function(){ … })()` دارند؛ پس `typeof percents` از یک اسکریپت دیگر `undefined` است.
**درمان:** خواندن دو مرحله‌ای — اول متغیر درون‌حافظه (اگر در دسترس بود)، بعد `localStorage` با کلیدهای هر اپ (هم آرایه و هم شیء با فیلد `percents`).

| اپ | کلید ذخیره‌سازی | شکل |
|---|---|---|
| gold | `gold_percents` | آرایه |
| gold2 | `kian_percents` | آرایه |
| gold3 | `stock____________tas9yl_new_unified` | شیء |
| gold4 | `mofid_atie_percents` | آرایه |
| gold5 | `energy_fund_synergy` | شیء |
| gold6 | `cement_factory_percents` | شیء |
| gold7 | `ahang_kian_percents` | شیء |
| gold8 | `pharma_kian_percents` | شیء |
| gold9 | `baharan_percents` | شیء |

### 🚨 درس ۲ — bidi علامت مثبت/منفی را جابه‌جا می‌کند
در `dir="rtl"` رشتهٔ `"+۱٫۵%"` به‌صورت `۱٫۵%+` رندر می‌شد.
**درمان:** روی خودِ عدد (نه کل ردیف): `direction: ltr; unicode-bidi: isolate;`.
**قانون:** هر عدد علامت‌دار در متن RTL باید ایزوله شود، وگرنه علامت سر جای غلط می‌نشیند.

### 🚨 درس ۳ — سال شمسی نباید جداکنندهٔ هزارگان بگیرد
`faNum(1405)` → `۱٬۴۰۵`. برای سال از `useGrouping:false` استفاده می‌شود: `faNum(1405, 0, true)`.

### 🚨 درس ۴ — تایم‌استمپ‌های چندفرمتی (تکرار درس دیدبان)
`normalizeTimestamp` چهار فرمت را می‌پذیرد: میلی‌ثانیه، ثانیه (×۱۰۰۰)، رشتهٔ عددی، رشتهٔ ISO؛ ارقام فارسی/عربی را لاتین می‌کند؛ و مقادیر خارج از بازهٔ ۲۰۰۰..۲۱۰۰ (مثل `0`) را **رد** می‌کند. `toNum` هم `٬`/`،`/فاصله را حذف و `٫` را به `.` تبدیل می‌کند.

### 🚨 درس ۵ — تست: `beforeunload` دادهٔ seed را می‌بلعد
اگر بعد از لود صفحه `localStorage` را seed کنید و سپس `reload` بزنید، اپ‌های `gold`/`gold2`/`gold4` در `beforeunload` وضعیت **درون‌حافظهٔ قبلی** را می‌نویسند و seed پاک می‌شود.
**درمان:** seed با `page.evaluateOnNewDocument` (پیش از اجرای اسکریپت اپ) + یک پرچم per-app (`__mrtest_seeded_<app>`)، چون همهٔ صفحات `file://` یک `localStorage` مشترک دارند.

### 🎨 تم روشن/تاریک
دو مجموعه توکن CSS روی ریشهٔ `.emr-mr`: پیش‌فرض روشن و `.emr-mr-dark`. تشخیص تم در زمان اجرا: کلاس `light-mode`/`dark-mode`، و در نبود آن **روشنایی رنگ متن `body`** (اگر متن روشن باشد، پس زمینه تیره است). با `MutationObserver` روی `class` بدنه هم‌گام می‌ماند.
کنتراست اندازه‌گیری‌شده: **۶٫۰۵ تا ۲۱** (حد AA = ۴٫۵).

### ⚡ کارایی
- رندر **فقط هنگام باز شدن پنل** (نه در لود اولیه).
- به‌روزرسانی زنده با `MutationObserver` روی `#percentList` + `requestAnimationFrame` (debounce) — بدون هیچ `setInterval`.
- نوار نسبت با `width` ثابت (بدون انیمیشن) — طبق قانون کارایی اسکرول.

### ✅ تست (Puppeteer + Chromium، ۳۹۰px)
| سنجه | نتیجه |
|---|---|
| ۹ اپ: باز/بسته، ۲ ماه، ۷ ردیف روز، مجموع `+۳٫۷۵%` | ✅ |
| «آخرین مقدار روز» + نشان «۲ ثبت» | ✅ |
| روز خنثی (صفر) جدا شمرده می‌شود | ✅ |
| کنتراست همهٔ عناصر ≥ ۴٫۵ | ✅ (کمینه ۶٫۰۵) |
| ارتفاع لمس ≥ ۴۴px، بدون سرریز افقی | ✅ |
| کلیک چیپ منوی آمار را باز نمی‌کند | ✅ |
| حفظ وضعیت باز پس از رفرش | ✅ |
| به‌روزرسانی زنده پس از افزودن درصد | ✅ |
| مرزهای شمسی (نوروز ۱۴۰۴/۱۴۰۵، ۲۳:۵۹ و ۰۰:۰۱ تهران) | ✅ |
| دادهٔ درصدها بدون تغییر (قبل/بعد) | ✅ |
| صفر خطای کنسول | ✅ |

### 🥊 «زور» (v123) — کدام طرف سنگین‌تر است
«تعداد روزها» گمراه‌کننده بود. مثال واقعی کاربر: ۲ روز **+۱۰٪** در برابر ۵ روز منفی که جمعشان **−۳٫۴۷٪** بود → تعداد می‌گفت «منفی برنده»، ولی مثبت‌ها **۵٫۸ برابر** سنگین‌تر بودند.
- `buildMonths` حالا `posSum`/`negSum` را هم برمی‌گرداند.
- **نوار نسبت بر اساس جمع (زور)** است، نه تعداد: `posSum / (posSum + |negSum|)`.
- **جملهٔ داوری** در کف حباب و **بالای** «مجموع ماه»: `🔺 مثبت‌ها ۵٫۸ برابر منفی‌ها سنگین‌ترند`.
- حالت‌های خاص: اختلاف کمتر از ۰٫۰۱٪ → «⚖️ دو طرف تقریباً برابرند» · یک طرف صفر → «همهٔ روزها مثبت/منفی بودند» · نسبت بیش از ۹٫۹ → «بسیار سنگین‌ترند» (تا جملهٔ «۴۰۰ برابر» ساخته نشود) · هر دو صفر → جمله حذف می‌شود.
- تعداد («۲ مثبت · ۵ منفی») به‌عنوان اطلاعات دوم باقی می‌ماند.
- `verdictOf` در `window.emrMonthly._debug` برای تست بیرون داده شده است.
- تست: ۹ اپ با مثال واقعی کاربر (نوار `85.2% / 14.8%`، داوری «۵٫۸ برابر»، مجموع `+۱۶٫۵۳%`) + ۸ حالت خاص + کنتراست ۸٫۶۷.

### 📌 جملهٔ داوری زیر خود حباب (v124)
اولش جمله **داخل** بخش جمع‌شونده بود؛ برای ماه‌های بسته دیده نمی‌شد و کاربر گفت «چیزی نمی‌بینم».
**درمان:** جمله حالا **آخرین فرزند `.emr-mr-month`** و بیرون از `.emr-mr-days` است، پس برای **هر ماه — باز یا بسته —** دیده می‌شود. ترتیب داخل حباب: تیتر → نوار زور → (روزها + مجموع ماه، جمع‌شونده) → جملهٔ داوری.
**درس:** هر «خلاصه‌ای» که باید همیشه دیده شود، نباید داخل ناحیهٔ جمع‌شونده باشد.

### 🧮 خط «تعداد کل» داخل کشو (v125)
داخل هر ماه، **بعد از «مجموع ماه»** و فقط وقتی کشو باز است:
`تعداد کل: ۲ مثبت · ۵ منفی` (و در صورت وجود: `· ۱ خنثی`).
- چون داخل `.emr-mr-days` است، در حالت بسته دیده نمی‌شود (خواستهٔ صریح کاربر).
- رنگ عدد هر طرف از توکن‌های `--mr-pos` / `--mr-neg` / `--mr-zero` می‌آید.
- چیپ‌های تیتر (۲ مثبت · ۵ منفی) هم دست‌نخورده باقی مانده‌اند؛ این خط فقط خلاصهٔ داخل کشو است.
- تست: در حالت باز `visible:true` با متن درست، در حالت بسته `visible:false`.

### 🏷️ نشان نسخه در تیتر پنل + داوری برای ماه تمام‌خنثی (v126)
کاربر مکرر می‌گفت «چیزی نمی‌بینم»؛ معلوم شد نسخهٔ کهنه از کش می‌آمد و راهی برای تشخیص نداشتیم.
- تیتر پنل حالا `<b class="emr-mr-ver">v126</b>` دارد. **اگر این نشان را نمی‌بینی، HTML کهنه است.** (این عدد باید همراه `CACHE_NAME` بامپ شود.)
- `verdictOf` برای ماهی که همهٔ روزهایش خنثی است هم جمله می‌دهد: `➖ همهٔ روزها خنثی بودند` — قبلاً `null` بود و آن ماه **هیچ خطی** زیر حباب نداشت.
- میان‌بر عیب‌یابی: باز کردن آدرس با `?v=126` چون Service Worker با تطبیق **کامل** URL کش می‌کند و کوئری تازه، کش HTML را دور می‌زند (داده دست‌نخورده می‌ماند).
- تست: نشان `v126` در ۹ اپ + `visible:true` برای داوری ماه بسته + حالت «همه خنثی».

### ✂️ حذف نشان نسخه از تیتر (v127)
کاربر گفت «حالت تیتر لازم نیست، برش دار» → `<b class="emr-mr-ver">` و استایل `.emr-mr-ver` از ۹ فایل حذف شد؛ تیتر دوباره فقط «📅 گزارش ماه‌به‌ماه» است.
**درس:** برای عیب‌یابی موقت از عناصر دائمی UI استفاده نکن؛ اگر لازم شد، پشت یک پرچم یا پارامتر `?debug=1` بگذار، نه در تیتر اصلی.

### 🐛 «تعداد کل نمی‌بینم» — محتوا زیر لبهٔ اسکرول پنل (v128)
کاربر می‌گفت خط «تعداد کل» را نمی‌بیند. اندازه‌گیری با Puppeteer نشان داد **رندر می‌شد ولی بیرون از ناحیهٔ دید بود**:
```
tallyTop: 857 | bodyBottom: 827 → inView: false   (در هر ۹ اپ)
```
علت: پنل بدنهٔ اسکرول‌شوندهٔ ثابت دارد (۵۲۳px) و با ۱۲ ردیف روز، «مجموع ماه»، «تعداد کل» و جملهٔ داوری **زیر لبه** می‌افتادند.
**درمان:** فهرست روزها داخل `.emr-mr-dlist` رفت با `max-height: 38vh; overflow-y: auto; overscroll-behavior: contain`. حالا فقط فهرست روزها اسکرول می‌شود و خلاصه‌ها (مجموع ماه، تعداد کل، داوری) همیشه در دید هستند.
نتیجهٔ اندازه‌گیری بعد از اصلاح: `inView: true` و `verdictInView: true` در هر ۹ اپ، و بدنهٔ پنل دیگر اسکرول بیرونی ندارد (`scrollHeight === clientHeight`).
**درس:** «عنصر در DOM هست» با «کاربر می‌بیند» یکی نیست. هر خلاصه‌ای که باید دیده شود، نباید ته یک ناحیهٔ اسکرول‌شونده بیفتد — یا بالای فهرست برود یا فهرست خودش اسکرول شود.

### `CACHE_NAME` = `emarat-portal-v128` · شاخهٔ `Y-17` → `main`

## 📈 تب «محاسبه رشد» در اپ نقدشوندگی (`liquidity/growth.html`) — v136

- `liquidity/growth.html` از اپ مستقل «ماشین‌حساب رشد نمادها» ساخته شد و به‌عنوان **تب دوم** `liquidity/index.html` با iframe اضافه شد (تب‌بار بالا: «💧 نقدشوندگی» | «📈 محاسبه رشد»).
- **محدودیت ۱۰تایی ستاره‌ها حذف شد** (کد `savedSymbols.length > 10` حذف شد)؛ لیست از چیپ‌های افقی به **ستون چپ کشویی** منتقل شد (دسکتاپ ثابت/جمع‌شو، موبایل کشویی از چپ با overlay).
- کلیدهای جدید با پیشوند یکتا + مهاجرت: `liquidity_growth_saved_v1` / `liquidity_growth_last_v1` / `liquidity_growth_token_v1` / `liquidity_growth_theme_v1`؛ کلید قدیمی `symbolsCache` عمداً حفظ شد (همان کلید یتیمِ ارزشمند).
- وابستگی‌های خارجی حذف شدند: `vendor/inter/inter.css` + `vendor/html2canvas/html2canvas.min.js` (بدون Google Fonts/cdnjs).
- تم مشترک: دکمهٔ تم بالای اپ؛ تب رشد با `postMessage` از آن پیروی می‌کند و دکمهٔ تم داخلی‌اش پنهان می‌شود.
- `?mock=1` روی `growth.html` برای تست آفلاین با دادهٔ نمونه (بدون نیاز به BrsApi).
- **حذف دو مرحله‌ای:** دکمهٔ ✕ مودال «بله، پاک کن» را باز می‌کند (قرمز `#c53030`، لمس ۴۴px)؛ انصراف/Escape/کلیک بیرون، مودال را می‌بندد و هیچ چیز حذف نمی‌شود.
- **لیست فشرده و عمودی:** هر ردیف ذخیره‌شده ~۴۶px، دکمهٔ حذف ۳۶px با ناحیهٔ لمس ۴۴px؛ نتایج جستجو در محتوای اصلی، زیر کادر جستجو و عمودی هستند.
- **کادر جستجو بیرون از کشو:** جستجو و نتایج آن به بالای کارت اصلی منتقل شدند؛ کشو فقط علاقه‌مندی‌ها + «پاک کردن همه» + دکمهٔ بستن را دارد.
- **پیش‌فرض‌های تب دوم:** ۱۰ نماد «مادیرا، زکشت، سبزوا، آبادا، کمرجان، تکپاد، مهرمام، شغدیر، نوری، سخوز» فقط یک‌بار و فقط در تب دوم (`growth.html`) به لیست اضافه می‌شوند؛ نمادهای تکراری نادیده گرفته می‌شوند و پرچم `liquidity_growth_defaults_v1` از افزودن دوباره جلوگیری می‌کند. تب اول (`liquidity/index.html`) دست‌نخورده است.
- **لیست یک‌ستونه:** `.fav-drawer .saved-list` حالا `flex-wrap: nowrap` دارد تا با ۱۰ آیتم به دو ستون نشکند؛ ارتفاع حداکثر `calc(100dvh - 190px)` و اسکرول عمودی.
- **دکمهٔ صفحهٔ روند:** «📈 روند میانگین روزانه» به `growth-trend.html` می‌رود؛ منطق مشترک در `liquidity/growth-stats.js` است.
- `CACHE_NAME` → `emarat-portal-v141`.

---

## 📈 صفحهٔ روند میانگین روزانه (`liquidity/growth-trend.html`) — v136

- **صفحهٔ جدا برای جلوگیری از شلوغی:** از دکمهٔ «📈 روند میانگین روزانه» در نتیجهٔ محاسبه باز می‌شود؛ تب دوم فقط دکمه را دارد.
- **بازه‌ها:** هفته (۵ روز)، ۱ ماه (۲۲)، ۲ ماه (۴۴)، ۳ ماه (۶۶)، ۶ ماه (۱۳۲)، ۱ سال (۲۵۰)، همه.
- **نمودار:** میله‌های سبز/قرمز رشد روزانه + خط آبی میانگین متحرک ۷ روزه + خط‌چین میانگین بازه؛ برای بازهٔ «همه» حداکثر ۱۲۰ میله نمونه‌برداری می‌شود.
- **کارت‌های بازه:** کلیک‌پذیر، با میانگین روزانهٔ هر بازه؛ بازهٔ فعال در `liquidity_growth_trend_period_v1` ذخیره می‌شود (پیش‌فرض `m1`).
- **داده:** از `symbolsCache` خوانده می‌شود (بدون درخواست دوباره)؛ متادیتا در `liquidity_growth_trend_meta_v1`.
- **منطق مشترک:** `liquidity/growth-stats.js` (یک منبع حقیقت برای `calcAvgGrowth`/`buildTrendSeries`).
- **دانلود:** «📸 دانلود تصویر» کارت بازه‌ها + نمودار را با html2canvas ذخیره می‌کند.
- **تم:** از `liquidity_growth_theme_v1` و پیام `emarat-theme` والد پیروی می‌کند؛ نمودار با تغییر تم دوباره رسم می‌شود.
- `CACHE_NAME` → `emarat-portal-v141`.

---

## 🔗 زنجیرهٔ «اتوماسیون اندروید → وب‌اپ» — بازگردانی `autoSyncFromBackup` (کش v130 · شاخهٔ `Y-19`)

### 🚨 حادثه: حذف بی‌صدای مسیر بازگردانی
کامیت `0673165` («ساختار شمسی سلسله‌مراتبی بکاپ‌ها») تابع `autoSyncFromBackup()` را از **۴ فایل** حذف کرد:
`gold4/percent.html` · `gold5/percent.html` · و کپی‌هایشان در `fund-automation-android/.../assets/webapp/`.

جایگزین فقط **آپلود** بود (`EmaratBackupPath.build()` + `recordUpdate()` + `<script src="../backup-path.js">`). **مسیر خواندن/ادغام هیچ جانشینی نگرفت** ❌

**نتیجهٔ عملی:** اپ اندروید درصد را حساب می‌کرد، در `localStorage` وب‌اپ می‌نوشت ✅، در گیت‌هاب آپلود می‌کرد ✅ — ولی وب‌اپ **هرگز نمی‌خواند**. کاربر فکر می‌کرد اتوماسیون کار نکرده.

**نشانهٔ خرابی در کد:** یک بلوک `/** ... */` (کامنت یتیم) بالای `reloadLocalData()` مانده بود که تابعش رفته بود. هر کامنت یتیمِ این‌شکلی = تابع حذف‌شده.

### 🩺 چطور تشخیص بدهیم
```bash
# باید ۲ باشد در هر دو فایل؛ اگر ۰ بود، بازگردانی شکسته است
grep -c "autoSyncFromBackup" gold4/percent.html gold5/percent.html
```

### ✅ درمان: تابع با پشتیبانی **دو مسیر**
اپ اندروید به **ریشه** آپلود می‌کند (`gold5/gold5_backup.json`) ولی وب‌اپ به **مسیر شمسی** (`gold5/1405/08/week-05/1405.08.30/`). پس تابع هر دو را به ترتیب امتحان می‌کند:

```javascript
const candidates = [];
if (window.EmaratBackupPath) candidates.push(window.EmaratBackupPath.build("gold5", new Date(), "gold5_backup.json"));
candidates.push("gold5_backup.json");        // fallback: مسیر ریشه
```

**قانون:** هر تابع بازگردانی که هم اپ بومی و هم وب‌اپ در آن می‌نویسند، **باید** چند مسیر را امتحان کند. یک مسیر ثابت = شکستن زنجیره با هر تغییر ساختار.

### 🎯 قالب داده در هر اپ (تلهٔ کلاسیک)

| اپ | کلید فهرست | قالب | کلید تاریخچه | کلید پایه |
|---|---|---|---|---|
| gold4 | `mofid_atie_percents` | **آرایه** | `mofid_atie_history` | `mofid_atie_baseNumber` |
| gold5 | `energy_fund_synergy` | **شیء** (`{percents, trash, goal, …}`) | `sinergy_history` | `sinergy_baseNumber` |

**قانون:** تابع بازگردانی gold5 **باید داخل IIFE** باشد (خط ۵۳۱–۱۴۶۵) و از `loadData()`/`saveData()` خودِ اپ استفاده کند؛ نه `reloadLocalData()` (که فقط gold4 دارد).

### ⚠️ تلهٔ ترتیب در gold4: `saveData` قبل از `reloadLocalData`
```javascript
// غلط — reloadLocalData آرایهٔ درون‌حافظه را از localStorage بازنویسی می‌کند
reloadLocalData(); saveData();   // ❌ رکوردهای ادغام‌شده پاک می‌شوند

// درست — اول ذخیره، بعد بازخوانی
saveData(); reloadLocalData(); updateUI();   // ✅
```
**درس:** هر تابعی که state را از `localStorage` بازسازی می‌کند، باید **بعد از** نوشتن صدا زده شود، نه قبل.

### 🛡️ گاردهای ضد نابودی داده
- `gold4` → `saveData()` با `if (!window.__stateLoaded) return;` محافظت می‌شود.
- تلورانس **۲۰۰۰ms** روی `timestamp` از ثبت تکراری جلوگیری می‌کند (هم در `percents` و هم در `history`).
- رکوردهای داخل `trash` **هرگز** برنمی‌گردند (احترام به حذف کاربر).
- `baseNumber` از **جدیدترین رکورد تاریخچه** گرفته می‌شود، نه از فایل ابری.
- ادغام `goal`/`periodTarget` فقط وقتی محلی خالی است؛ `highlightedStates` با `Object.assign` و اولویت محلی.

### 🧪 تست‌های واقعی (Puppeteer + Chromium)
| تست | انتظار | نتیجه |
|---|---|---|
| بازگردانی از بکاپ با `localStorage` خالی | رکوردها بیایند | ✅ gold4 1/1 · gold5 1/1 |
| ۵ رکورد محلی + ۱ ابری | ۶ رکورد (نه ۱) | ✅ |
| رفرش دوم | همان ۶ (بدون تکرار) | ✅ |
| دادهٔ جانبی (`goal`) | حفظ شود | ✅ |
| آفلاین (abort روی `_backup.json`) | صفحه نشکند، صفر خطا | ✅ |

**تلهٔ تست:** اگر با `page.evaluate` بعد از `goto` seed کنید، اسکریپت صفحه **قبل از** seed اجرا شده و `localStorage` را بازنویسی می‌کند. باید از `page.evaluateOnNewDocument` استفاده شود.

### 📌 خلاصهٔ عملی
```
۱. grep -c autoSyncFromBackup <file>   → باید ۲ باشد
۲. کامنت یتیم بالای reloadLocalData  → نشانهٔ حذف تابع
۳. هر دو مسیر (شمسی + ریشه) امتحان شود
۴. در gold4: saveData() قبل از reloadLocalData()
۵. CACHE_NAME بامپ شود
```
`CACHE_NAME` = `emarat-portal-v130` · شاخهٔ `Y-19` → `main`

---

## 🔗 هماهنگی اپ اندروید «اتوماسیون ثبت درصد» با وب‌اپلیکیشن‌های مربوطه

> **وضعیت کلی: ✅ هماهنگ** — اپ اندروید و وب‌اپ‌های `gold4`/`gold5` روی یک قرارداد داده کار می‌کنند.
> این بخش قرارداد را ثبت می‌کند تا هیچ تغییر آینده‌ای بی‌صدا آن را نشکند.

### 📐 قرارداد داده (تنها منبع حقیقت)

| مورد | gold4 (آتیه مفید) | gold5 (سینرژی) |
|---|---|---|
| کلید فهرست درصد | `mofid_atie_percents` (**آرایه**) | `energy_fund_synergy` (**شیء**) |
| کلید تاریخچه | `mofid_atie_history` | `sinergy_history` |
| کلید مقدار پایه | `mofid_atie_baseNumber` | `sinergy_baseNumber` |
| کلید قله | `mofid_atie_peakNumber` | `sinergy_peakNumber` |
| صفحهٔ ورود اپ | `assets/webapp/gold4/index.html` | `assets/webapp/gold5/index.html` |
| صفحهٔ ثبت | `gold4/percent.html` | `gold5/percent.html` |
| موتور محاسبه | `gold4/calculator.html` | `gold5/calculator.html` |
| فایل بکاپ | `gold4/gold4_backup.json` | `gold5/gold5_backup.json` |

**⚠️ تفاوت قالب:** gold4 آرایهٔ خام ذخیره می‌کند، gold5 شیء `{percents, trash, goal, highlightedStates, periodTarget, achievedPeriods, notes}`. هر کد مشترکی باید **هر دو قالب** را بخواند.

### 🔄 مسیر کامل داده (چهار حلقه)

```
۱. استخراج    AutomationEngine.kt  →  WebView واقعی، ۴ لایه (network/text/dom/ai)
۲. محاسبه     WebAppCalculator.kt  →  موتور خود calculator.html + دقت ۶ رقم از اپ
۳. نوشتن      WebAppWriter.kt      →  localStorage وب‌اپ در WebView جداگانه (origin متفاوت)
۴. آپلود      BackupManager.kt     →  GitHub API با BackupMerger (ادغام دوطرفه)
   بازخوانی   percent.html         →  autoSyncFromBackup() دو مسیر را امتحان می‌کند
```

**نکتهٔ حیاتی:** `localStorage` به origin گره خورده است. اتوماسیون روی `m.easytrader.ir` است ولی وب‌اپ روی `file://`. پس نوشتن **باید** در WebView جداگانه انجام شود — نه در WebView اتوماسیون.

### ✅ وضعیت تأییدشدهٔ فایل‌های assets (هش SHA-256)

| فایل | وضعیت |
|---|---|
| `gold4/percent.html` | ✅ یکسان با وب‌اپ |
| `gold4/index.html` | ✅ یکسان |
| `gold5/percent.html` | ✅ یکسان |
| `gold5/index.html` | ✅ یکسان |
| `gold5/growth.html` | ✅ یکسان |
| `refresh-button.js` | ✅ یکسان |
| `price-import.js` | ✅ یکسان |
| `backup-path.js` | ✅ یکسان |

### ⚠️ چهار فایل که assets **عقب‌تر** است (باید همگام شوند)

| فایل | تفاوت | خطر |
|---|---|---|
| `cloud-sync.js` | assets گارد قدیمی `localStorage.length <= 2` دارد؛ وب `DATA_KEY_PATTERN` | 🔴 **بحرانی** — همان باگ «چند ماه به عقب» |
| `usage-tracker.js` | assets مسیر شمسی `EmaratBackupPath.build` را ندارد | 🟡 کم — فقط مسیر بکاپ |
| `gold5/price.html` | assets بلوک «کلید اختصاصی مسیر بکاپ» را ندارد | 🟡 کم |
| `gold4|gold5/calculator.html` | جای `<script src="../storage-guard.js">` متفاوت (بالا vs پایین) | 🟢 ناچیز |

**چرا `cloud-sync.js` بحرانی است:** گارد قدیمی `localStorage.length` کلیدهای تنظیمات/تم/گیت‌هاب را هم می‌شمارد. با یک کلید تنظیمات، شرط «گوشی خالی است» برقرار می‌شود و **نسخهٔ کهنهٔ ابری روی تاریخچهٔ تازه می‌نشیند** → بازگشت چند ماه به عقب. نسخهٔ وب فقط **کلیدهای داده** را می‌شمارد.

### 🛡️ قانون همگام‌سازی assets

```bash
A="fund-automation-android/app/src/main/assets/webapp"
for f in gold4/percent.html gold4/calculator.html gold4/index.html \
         gold5/percent.html gold5/calculator.html gold5/index.html \
         gold5/price.html gold5/growth.html; do
    cp "$f" "$A/$f"
done
for f in cloud-sync.js usage-tracker.js refresh-button.js price-import.js backup-path.js; do
    cp "$f" "$A/$f"
done
```

**قانون:** هر تغییر در `gold4/`، `gold5/` یا فایل‌های مشترک ریشه **باید** در `assets/webapp/` آینه شود. وگرنه کاربر APK رفتار قدیمی می‌بیند در حالی که سایت رفتار جدید دارد.

### 🧪 اعتبارسنجی سریع

```bash
# ۱) هش همهٔ فایل‌های مشترک باید یکسان باشد
A="fund-automation-android/app/src/main/assets/webapp"
for f in gold4/percent.html gold5/percent.html cloud-sync.js usage-tracker.js; do
    [ "$(sha256sum $f|cut -c1-12)" = "$(sha256sum $A/$f|cut -c1-12)" ] && echo "✅ $f" || echo "❌ $f"
done

# ۲) بازگردانی در هر دو فایل باید ۲ بار باشد
grep -c "autoSyncFromBackup" gold4/percent.html gold5/percent.html

# ۳) هیچ وابستگی خارجی نباشد
grep -rnE '<(link|script)[^>]*(href|src)="https?://(cdnjs|fonts\.googleapis|fonts\.gstatic|unpkg|jsdelivr)' --include=*.html . | wc -l
```

### 🚫 جلوگیری از ثبت تکراری (رفتار تأییدشده)
`WebAppReader.manualEntries()` فقط رکوردهای `manual` را می‌شمارد. اگر کاربر امروز **دستی** ثبت کرده باشد، اتوماسیون آن صندوق را دست‌نخورده رها می‌کند. رکوردهای `source: "automation"` نادیده گرفته می‌شوند تا اجرای دوباره در همان روز مسدود نشود.

### 📌 نسخه‌ها
```
اپ اندروید : versionName 1.10.1 / versionCode 12 / ir.omarat.fundautomation
وب‌اپ      : CACHE_NAME = emarat-portal-v130
تست کاتلین : ۶ کلاس (BackupMerger, BackupMergerRealData, FundTextScanner,
             FundWindowResilience, ManualEntryFilter, PercentPrecision)
```


## 📜 اسکرول تب دوم «محاسبه رشد» — هم‌گام با محتوا (v140)

- **نشانه:** در تب دوم، پایین صفحه یک فضای خالی تیره می‌ماند و دکمه‌های پایین (روند/دانلود/بروزرسانی) دیده نمی‌شوند.
- **ریشه:** `#growthFrame` ارتفاع ثابت `calc(100dvh - 150px)` داشت؛ محتوای رشد داخل iframe اسکرول می‌شد و صفحهٔ والد فقط ~۶۴px فضای خالی زیر iframe نشان می‌داد.
- **درمان:** `height:auto; min-height:calc(100dvh - 150px)` + `syncGrowthFrameHeight()` که ارتفاع iframe را از `contentDocument.documentElement.scrollHeight` می‌گیرد؛ `ResizeObserver` روی `documentElement`/`body` + رویدادهای `load`/`resize`. حالا کل تب دوم با اسکرول صفحهٔ والد دیده می‌شود، مثل تب اول.
- **برگشت:** تغییرات سایهٔ دکمه (v138/v139) که اشتباه بود حذف شد؛ `refresh-button.js` سراسری دست‌نخورده است.
- `CACHE_NAME` → `emarat-portal-v141`.


## 🗂️ تب‌های لیست نمادها: تک سهم‌ها / صندوق‌ها (v141)

- **درخواست:** در لیست (کشوی «☰ لیست») نمادها به دو دستهٔ «تک سهم‌ها» و «صندوق‌ها» جدا شوند.
- **پیاده‌سازی:** `savedListTab` + دو دکمهٔ تب در `favDrawer`؛ فیلتر بر اساس `getSymbolType(info.cs)` — «صندوق» و «اهرمی» در تب صندوق‌ها، بقیه در تک سهم‌ها. شمارندهٔ هر تب + ذخیرهٔ تب فعال در `liquidity_growth_list_tab_v1`.
- **دسترسی:** `role=tablist/tab`، `aria-selected`، حداقل ارتفاع ۴۴px.
- **تست:** ۵ نماد نمونه (۲ سهام + ۳ صندوق) → تب سهام ۲، تب صندوق ۳؛ حذف/پاک‌سازی و حفظ تب پس از رفرش.
- `CACHE_NAME` → `emarat-portal-v141`.


## 📜 اسکرول مستقل لیست علاقه‌مندی‌ها (v142)

- **درخواست:** در کشوی «⭐ علاقه‌مندی‌ها»، فقط خود لیست اسکرول شود؛ هدر، دو تب و راهنمای پایین ثابت بمانند.
- **درمان:** `.fav-drawer` → `display:flex; flex-direction:column; overflow:hidden`؛ `.saved-list` → `flex:1 1 auto; min-height:0; overflow-y:auto; overscroll-behavior:contain` و حذف `max-height` ثابت. هدر/تب‌ها/راهنما `flex:0 0 auto`.
- **حفظ اسکرول هر تب:** `savedScroll = { stocks:0, funds:0 }` + `switchSavedTab()`؛ با تغییر تب، موقعیت اسکرول همان تب بازگردانده می‌شود و موقعیت تب قبلی ذخیره می‌شود.
- **تست:** ۳۰ نماد → لیست سهام اسکرول مستقل، هدر/تب‌ها ثابت، بدون اسکرول کل کشو؛ جابه‌جایی بین تب‌ها موقعیت هر لیست را حفظ می‌کند.
- `CACHE_NAME` → `emarat-portal-v142`.


## 📜 قفل ارتفاع iframe هنگام باز بودن کشوی لیست (v143)

- **نشانه:** کشوی «⭐ علاقه‌مندی‌ها» اول درست باز می‌شد، ولی بعد از ~۲ ثانیه از حالت مستقل خارج می‌شد و لیست تا کف صفحه کشیده نمی‌شد.
- **ریشه:** `syncGrowthFrameHeight()` در صفحهٔ والد ارتفاع iframe را از ارتفاع محتوا (۹۵۰px) می‌گرفت؛ اگر کشو باز بود، iframe از کادر دید (۸۴۴px) بزرگ‌تر می‌شد و کشو/لیست پایین‌تر از صفحه می‌افتاد.
- **درمان:** صفحهٔ رشد با `postMessage({type:'emarat-growth-drawer', open})` باز/بسته شدن کشو را به والد خبر می‌دهد. والد `growthDrawerOpen` را ست می‌کند، `syncGrowthFrameHeight()` را در حالت باز رد می‌کند و ارتفاع iframe را روی **ارتفاع دید** قفل می‌کند (`setGrowthFrameVisibleHeight`). با `resize`/`visualViewport.resize`/`scroll` هم به‌روز می‌شود.
- **نتیجه:** کشو و لیست تا کف صفحه کشیده می‌شوند و اسکرول مستقل پایدار می‌ماند (بدون پرش بعد از ۲ ثانیه).
- `CACHE_NAME` → `emarat-portal-v143`.


## ⚡ اپ «ثبت درصد ۱۰» — آبادا (gold10/) — v144

### هویت
- **پوشه:** `gold10/` (کلون از `gold9`) | **کلیدها با پیشوند `abadan_`**
- **`<title>`:** `ثبت درصد 10 · آبادا` | **داخل اپ:** «آبادا» + زیرنویس «تولید نیروی برق آبادان»
- **`manifest.name/short_name`:** `ثبت درصد 10` (بدون کلمهٔ حساس)
- **تم:** رعد و برق — آبی طوفانی `#1d6fd0`، زرد الکتریکی `#ffd60a`، پس‌زمینه `#0a1220`، کارت `#111d30`
- **۴ تب:** ثبت درصد / محاسبه تغییرات / ثبت ابطال / مدیریت رشد

### کلیدهای ذخیره‌سازی
`abadan_percents` (شیء: percents/trash/goal/notes/…) · `abadan_history` · `abadan_baseNumber` · `abadan_peakNumber` · `abadan_prices_v1` · `theme_gold10` · `github_backup_filepath_gold10` · `GrowthDB_gold10`

### دارایی تصویری (۳۳ فایل، تولیدشده با Pillow + supersampling)
- `assets/a01..a12.png` + `@2x` (آیکون تب‌ها/کارت‌ها) · `assets/b01..b09.webp` (بنر) · `abadan_bg.jpg/webp` (پس‌زمینهٔ طوفان)
- آیکون اپ: صاعقهٔ زرد روی گرادیان آبی/بنفش (بدون متن) + همهٔ چگالی‌ها و maskable
- **دام `.gitignore`:** الگوی `*.png` باید استثنای `!gold10/assets/*.png` داشته باشد — بررسی با `git add -An gold10`

### اتصالات اکوسیستم
| مسیر | تغییر |
|---|---|
| `index.html` (پورتال) | کارت `{id:'gold10', title:'ثبت درصد 10'}` + `/gold10/` در مسیرهای مجاز iframe |
| `sw.js` | ۴۷ فایل gold10 در `ASSETS` · `CACHE_NAME` → `emarat-portal-v144` |
| `monitor/index.html` | `MONITOR_HISTORY_KEYS[10]`/`peakKeys[10]` در ۶ نقشه · حلقه‌ها `<= 10` · `getAllAppsPercentData` · `appNoteSources` |
| `monthly-deposit/index.html` | `APP_PERCENT_LABELS[10]` · `DEFAULT_FUND_MAPPING[10]` · حلقه‌ها `<= 10` |
| `profit-calculator/calc2.html` + `total.html` | گزینهٔ `abadan_percents` + عنوان |
| `detective/index.html` | کارت پشتیبان/بازیابی با کلیدهای `abadan_*` |
| `rescue/index.html` | الگوهای `^abadan_` / `^theme_gold10$` |
| `usage/index.html` | `gold10: 'ثبت درصد 10'` |
| `storage-guard.js` (+ ۲ آینهٔ اندروید) | `'abadan_': 'ثبت درصد ۱۰'` در `KEY_OWNERS` |

### کارایی
- `background-attachment: fixed` از `percent.html` حذف شد (طبق قانون کارایی اسکرول).
- رنگ کارت و حاشیه‌ها از rgba زیتونی به rgba آبی تبدیل شد (`rgba(17,29,48,0.92)` / `rgba(63,169,245,…)`).

### تست (۳۹ سنجه، همه پاس)
- ۲۸ سنجهٔ مرورگری: عنوان/برند/۴ تب/آیکون‌ها، جریان محاسبه (۱۰٪ → `abadan_history` + `abadan_percents`)، درصد/ابطال/رشد بدون خطا و بدون تصویر شکسته، کارت پورتال.
- ۱۱ سنجهٔ اکوسیستم: دیدبان (۴ نقشهٔ تاریخچه + ۲ قله + ۳ حلقه + DOM)، واریز ماهیانه، ماشین‌حساب، کنتراست (کمینه **۵٫۴۷**).
- `check-refresh-button.py` ✅ · `check-session-secrets.py` ✅ · وابستگی خارجی **صفر**.

### شاخه
`P-1` → merge در `main`.

---

## 🍰 اپ «ثبت درصد ۱۱» — غسالم (gold11/) — v148

### هویت
- **پوشه:** `gold11/` (کلون از `gold10`) | **کلیدها با پیشوند `ghasalem_`**
- **`<title>`:** `ثبت درصد 11 · غسالم` | **داخل اپ:** «غسالم» + زیرنویس «شرکت صنایع غذایی سالم · تولیدکنندهٔ کیک تیتاب»
- **`manifest.name/short_name`:** `ثبت درصد 11` (بدون کلمهٔ حساس)
- **تم:** شکلاتی–کارامل — `#b45309` (کارامل)، `#9d174d` (شاتوتی/بری)، `#fbbf24` (طلایی)، پس‌زمینه `#17110c`، کارت `#2b1e14`
- **۴ تب:** ثبت درصد / محاسبه تغییرات / ثبت ابطال / مدیریت رشد

### کلیدهای ذخیره‌سازی
`ghasalem_percents` (شیء: percents/trash/goal/notes/…) · `ghasalem_history` · `ghasalem_baseNumber` · `ghasalem_peakNumber` · `ghasalem_prices_v1` · `theme_gold11` · `github_backup_filepath_gold11` · `GrowthDB_gold11`

### دارایی تصویری (۴۷ فایل)
- `assets/a01..a12.png` + `@2x` · `assets/b01..b09.webp` (از gold10 — آیکون‌های عمومی، نه مخصوص شرکت)
- `ghasalem_bg.jpg/webp` — گرادیان شکلاتی با بوکهٔ نرم (Pillow، ۱۰۸۰×۱۹۲۰)
- آیکون: **کیک سه‌طبقه با گیلاس** روی گرادیان کارامل (بدون متن) + همهٔ چگالی‌ها و maskable
- **دام `.gitignore`:** استثنای `!gold11/assets/*.png` اضافه شد — بدون آن ۲۴ فایل از ۳۳ فایل assets نادیده گرفته می‌شد (`git add -An gold11` = ۴۷ فایل).

### اتصالات اکوسیستم
| مسیر | تغییر |
|---|---|
| `index.html` (پورتال) | کارت `{id:'gold11', title:'ثبت درصد 11'}` + `/gold11/` در مسیرهای مجاز iframe |
| `sw.js` | ۴۷ فایل gold11 در `ASSETS` · `CACHE_NAME` → `emarat-portal-v148` |
| `monitor/index.html` | `11: ghasalem_history`/`ghasalem_peakNumber` در ۶ نقشه · ۳ حلقه `<= 11` · بلوک `getAllAppsPercentData` · `appNoteSources` |
| `monthly-deposit/index.html` | `APP_PERCENT_LABELS[11]` · `DEFAULT_FUND_MAPPING[11]` · ۲ حلقه `<= 11` |
| `profit-calculator/calc2.html` + `total.html` | گزینهٔ `ghasalem_percents` + عنوان |
| `detective/index.html` | کارت «ثبت درصد 11 (غسالم)» با کلیدهای `ghasalem_*` |
| `rescue/index.html` | الگوهای `^ghasalem_` / `^theme_gold11$` / `^gold11_growth_theme$` |
| `usage/index.html` | `gold11: 'ثبت درصد 11'` |
| `storage-guard.js` (+ ۲ آینهٔ اندروید) | `'ghasalem_': 'ثبت درصد ۱۱'` در `KEY_OWNERS` |

### 🚨 درس — کلون کردن پالت آبی، «رنگ‌های پنهان» را جا می‌گذارد
جایگزینی هگزهای اصلی کافی نبود: `rgba(63,169,245,…)`، `rgba(17,29,48,…)`، `rgba(99,102,241,…)`، `#1c4b7a`، `#9fc2e8`، `#123a6b`، `#d6e4f7`، `#bcd8f5`، `#7b5cff`، `#5b8def`، `#46552a`، و **گرادیان‌های تب‌بار در `index.html`** (`#1b5fb8`، `#2a7fd4`، `#0f3f7a`) همه باقی ماندند و نوار تب آبی شد.
**قاعده:** پس از تغییر برند، `grep -ohE "rgba?\([0-9]{1,3}, ?[0-9]{1,3}, ?[0-9]{1,3}"` و `grep -ohE "#[0-9a-fA-F]{6}" | sort | uniq -c` بزن و **چشمی** باقی‌مانده‌ها را ببین؛ سپس اسکرین‌شات بگیر.

### تست (همه پاس)
- ۵ صفحه: صفر خطای کنسول، صفر تصویر شکسته، صفر درخواست ناموفق.
- جریان محاسبه: ۱٬۰۰۰٬۰۰۰ → ۱٬۰۱۵٬۰۰۰ ⇒ `ghasalem_percents` با `value:1.5` و `source:'manual'` + همهٔ کلیدهای شیء.
- کنتراست سراسری (WCAG با ترکیب آلفا و گرادیان): درصد/ماشین‌حساب/قیمت/رشد ✅ (موارد گزارش‌شده فقط متن‌های گرادیانی و دکمه‌های ایموجی بودند).
- اکوسیستم: پورتال ✅ · دیدبان (`app-badge` «ثبت درصد 11») ✅ · واریز ماهیانه (برچسب ۱۱) ✅ · ماشین‌حساب (گزینهٔ منبع) ✅ · کارآگاه («ثبت درصد 11 (غسالم)») ✅ · جعبهٔ نجات ✅
- `check-refresh-button.py`: هر ۵ صفحهٔ gold11 دقیقاً ۱ دکمه ✅ · وابستگی خارجی **صفر** ✅
- (موارد از قبل موجود روی `main`، بی‌ربط به این کار: `kanalyab/index.html` بدون دکمهٔ به‌روزرسانی، و `gold4|gold5/*_backup.json` هنوز ردیابی‌شده.)

### شاخه
`P-3` → merge در `main` (کش `v148`).

## 🔔 قانون یادآوری امنیتی پایان پروژه (The End-of-Project Security Reminder)

**زمان اجرا:** فقط **در پایان هر پروژه/تحویل** — یعنی آخرین پیام گزارش نهایی.

**قانون:** در پایان کار، **یک یادآوری کوتاه** (یک یا دو خط، نه بیشتر) بده که:

1. کلیدها و توکن‌های لو رفته باید **باطل (Revoke)** شوند — Gemini/Jules، ربات تلگرام، گیت‌هاب، کلودفلر.
2. کلید تازه فقط در **`localStorage`** کاربر ذخیره شود، نه در کد و نه در گیت.
3. **حذف از کد کافی نیست:** تاریخچهٔ گیت و فورک‌ها کلید قدیمی را نگه می‌دارند؛ پس باطل‌کردن الزامی است.

**قالب پیشنهادی:**
> 🔐 یادآوری پایان کار: کلیدهای قدیمی (Gemini/تلگرام/گیت‌هاب) را باطل کن و کلید تازه را فقط در `localStorage` بگذار.

**ممنوع:** تکرار این هشدار در **ابتدای** کار یا در پیام‌های میانی. اگر هر پیام تکرار شود، کاربر خسته می‌شود و اثرش را از دست می‌دهد.

---

## 📤 پنل آپلود (`upload/index.html`) — انتقال فایل بدون واسطه

### چرا ساخته شد
ارسال تصویر با Quick Share ناکام می‌ماند (`uploadCompleted: false`, `0 B / 1.0 MB`) و واسطه‌ها سهمیه/واترمارک دارند. این پنل فایل را مستقیم در **مخزن خود کاربر** می‌گذارد و **لینک خام** می‌دهد.

### مسیر
`upload/index.html` → کارت «پنل آپلود» در پورتال (`index.html`، مسیر مجاز iframe) · `sw.js` (۳ فایل، کش `emarat-portal-v149`) · `refresh-button.js` · `usage-tracker.js` (`data-app="upload"`) · `storage-guard.js`.

### کلیدهای ذخیره‌سازی (اختصاصی — طبق قانون مالکیت کلید)
`upload_panel_token` · `upload_panel_repo` · `upload_panel_branch` · `upload_panel_path`
پیشفرض مسیر: `uploads` · پیشفرض مخزن: `om2025p/8gfrswwwvvv853ftygd444---hgcfhooodd`

### 🔑 قاعدهٔ طلایی
توکن **هرگز** در کد نیست. در ⚙️ تنظیمات گرفته و فقط در `localStorage` مرورگر کاربر ذخیره می‌شود (با `EmaratStorage.safeSet`). اگر `upload_panel_*` خالی باشد، از کلیدهای بکاپ (`github_backup_token/repo/branch`) خوانده می‌شود — ولی نوشتن همیشه در کلید اختصاصی انجام میشود.

### جریان آپلود
```
GET  /repos/{repo}/contents/{path}?ref={branch}   → اگر ۲۰۰ بود، sha برای بازنویسی
PUT  /repos/{repo}/contents/{path}                → base64 از FileReader
لینک: https://raw.githubusercontent.com/{repo}/{branch}/{path}
```

### نکات پیاده‌سازی
- **CORS:** درخواست با هدر `Authorization` پیشپرواز (OPTIONS) میزند؛ `api.github.com` با `Access-Control-Allow-Origin: *` پاسخ میدهد. روی `file://` (آینهٔ اندروید) هم `Origin: null` پذیرفته میشود، ولی تست محلی باید روی `http://127.0.0.1` انجام شود.
- **حد حجم:** ۸ مگابایت برای هر فایل (پیام فارسی و رد فایل بزرگتر).
- **تایمر پیام:** `msgTimer` با هر `showMsg` پاک میشود؛ وگرنه تایمر «تنظیمات ذخیره شد» پیام خطای بعدی را محو میکرد (باگ واقعی که تست گرفت).
- **مخزن عمومی است** ⇒ فایل آپلودشده برای همه دیده میشود. در UI هشدار داده شده.

### تست (Puppeteer + API تقلبی)
✅ ذخیرهٔ تنظیمات · ✅ افزودن فایل به فهرست · ✅ آپلود و تولید لینک خام · ✅ دکمهٔ غیرفعال بدون فایل · ✅ صفر خطای کنسول · ✅ بدون سرریز افقی در ۳۹۰px.
⚠️ اگر `storage-guard` در اولین بازدید رفرش کند، فهرست انتخابشده پاک میشود (رفتار مستند `autoHealOnLoad`).

### 🎨 دارایی‌های تصویری gold11 (نسخهٔ تی‌تاپ — v150)
- **آیکون‌ها `a01..a12`:** از شیت ۴×۴ هوش مصنوعی، با flood-fill از لبه‌ها کرمِ کارت حذف و فقط گلیف با آلفا ماند (۲۵۶px، بدون `@2x`). نگاشت: دفتر/نمودار/برچسب/رشد/سکه/ماشین‌حساب/مدال/فلش سبز/بازچرخش/فلش قرمز/کوه/ابر.
- **بنرها `b01..b04`:** از شیت ۲×۲ (۶۷۶×۳۷۲). متن انگلیسی بنرها (`TI TOP PERFORMANCE METRICS` / `TI TOP PRICE POINT`) با درون‌یابی عمودی هر ستون + بلور پردار پاک شد (بدون cv2 — فقط Pillow).
- **آیکون اپ:** از تصویر seedream 2048؛ سفیدی گوشه‌ها با flood-fill شفاف شد، `apple-touch` و `maskable` با رنگ گرم `(192,143,87)` پر شدند (iOS شفافیت را سیاه می‌کند).
- **پاک‌سازی:** `a*@2x.png` و `b05..b09.webp` حذف و از `ASSETS` هم برداشته شدند → ۱۶ ورودی.
- **تله:** `ImageDraw.floodfill` از **گوشهٔ ۰** روی حاشیهٔ تیرهٔ کارت می‌نشیند و هیچ‌چیز پر نمی‌کند؛ نقطهٔ شروع باید ۲–۴px داخل کارت باشد. و `INSET=6` برای حذف درز بین خانه‌های شیت لازم است.

## ☁️ بکاپ ابری «مدیریت رشد» — پایان باگ «تب چهارم خالی شد» (v151)

### ریشهٔ حادثه
تب چهارم (`growth.html`) داده‌اش را در **IndexedDB** (`GrowthDB_<app>`) نگه می‌دارد، نه `localStorage`.
بکاپ کامل دیدبان فقط `localStorage` + سایه را برمی‌داشت → جدول رشد **در هیچ بکاپی نبود**.
وقتی دادهٔ سایت پاک شد (Clear site data / eviction)، درصدها از بکاپ گیت‌هاب برگشتند ولی رشد برای همیشه رفت.

**مدرک:** در ۴ فایل بکاپ کاربر (حتی ۵٫۶MB) تعداد `unitPrice`/`descType` **صفر** بود.

### `growth-cloud.js` (ریشهٔ مخزن) — یک ماژول برای هر ۸ اپ
تزریق در `gold*​/growth.html` **پیش از** `refresh-button.js`:
```html
<script src="../growth-cloud.js" data-app="gold11"></script>
```
`data-app` شناسهٔ اپ است (`gold1`, `gold3`, `gold5`, `gold6`, `gold8`, `gold9`, `gold10`, `gold11`).

| رفتار | جزئیات |
|---|---|
| آپلود خودکار | debounce ۴ ثانیه بعد از هر نوشتن؛ اگر محتوا تغییر نکرده باشد **کمیت نمی‌سازد** |
| ادغام | `Map` بر اساس `id`؛ ردیف‌های ابری که محلی ندارد **حفظ می‌شوند** (هرگز حذف نمی‌شوند) |
| محافظ قطعی | اگر خواندن ابری شکست بخورد (شبکه/۵۰۰) **هیچ آپلودی انجام نمی‌شود** تا ابر پاک نشود |
| بازگردانی خودکار | اگر محلی خالی و ابری پر باشد، خودکار می‌نویسد و رفرش می‌کند |
| بازگردانی دستی | منوی ☰ → «⬇️ بازیابی از بکاپ ابری» (با `confirm`) |
| آپلود فوری | منوی ☰ → «☁️ بکاپ ابری فوری» |
| گارد بازیابی فایل | اگر `app` فایل با اپ فعلی نخواند، `confirm` هشدار می‌دهد |
| مسیر ابری | `growth/<app>_growth_backup.json` در همان مخزن خصوصی (`github_backup_repo`) |
| توکن | فقط از `localStorage` (`github_backup_token/repo/branch`) — بدون hardcode |

**نکتهٔ فنی:** ماژول توابع سراسری صفحه (`updateRowInDB`، `addRowToDB`، `deleteRowFromDB`، `clearAllRows`، `saveCapital`، `restoreData`) را wrap می‌کند؛ پس **هیچ تغییری در کد ۸ صفحه لازم نبود** جز یک تگ اسکریپت.

### دیدبان: بکاپ کامل واقعاً کامل شد
- `collectFullBackup()` حالا `growth` را هم برمی‌گرداند (`existingGrowthDbs` + `readGrowthDb`).
- فایل خروجی: `{ _meta, data, _shadow, _growth }` با `_meta.growthApps` و `_meta.growthRows`.
- بازیابی: اگر `_growth` در فایل باشد، `restoreGrowthDatabases()` ردیف‌ها را در `GrowthDB_*` می‌نویسد (clear + put با حفظ `id`) و در پیام موفقیت تعداد ردیف‌های رشد را هم می‌گوید.

### تست‌های انجام‌شده (Puppeteer + mock GitHub API)
| تست | نتیجه |
|---|---|
| آیتم‌های منو تزریق شدند | ✅ ۲ آیتم |
| آپلود خودکار یک ردیف | ✅ ۱ PUT، ردیف با `unitPrice/quantity/amount` |
| پاک شدن کامل داده (کانتکست تازه) | ✅ بازگردانی خودکار ۳ ردیف |
| افزودن ردیف تازه به ابری ۳ ردیفی | ✅ ۴ ردیف (هیچ ردیفی گم نشد) |
| ویرایش ردیف موجود | ✅ ۳ ردیف، مقدار تازه برنده |
| خطای ۵۰۰ در خواندن ابری | ✅ ۰ آپلود + پیام فارسی |
| بکاپ دیدبان | ✅ `growth.gold11` با ۲ ردیف + سرمایه |
| بازگردانی دیدبان | ✅ ردیف و سرمایه درست |

### نسخه
`CACHE_NAME` → `emarat-portal-v151` · `growth-cloud.js` در `ASSETS`.

## 🏦 اپ «ثبت درصد ۱۲» — سهم داتام (gold12/)

### هویت
- **پوشه:** `gold12/` (کلون کامل از `gold11` = جدیدترین نسخه)
- **`<title>`:** `ثبت درصد 12 · داتام` | **`manifest.name`:** `ثبت درصد 12`
- **عنوان داخل اپ:** «سهم داتام» | **زیرعنوان:** «گروه مالی داتام · هلدینگ سرمایه‌گذاری»
- **کلیدهای ذخیره‌سازی:** `datam_percents` (شیء: percents/trash/goal/notes/…)، `datam_history`، `datam_baseNumber`، `datam_peakNumber`، `datam_prices_v1`
- **IndexedDB رشد:** `GrowthDB_gold12` | **بکاپ ابری رشد:** `growth/gold12_growth_backup.json`

### پالت (سرمه‌ای–طلایی–فیروزه‌ای)
| نقش | رنگ |
|---|---|
| پس‌زمینه | `#0a1526` |
| کارت | `rgba(18, 35, 63, 0.92)` |
| طلایی برند | `#d4af37` / دکمه‌ها `#8a6a12` (کنتراست با متن سفید ≥ ۴.۵) |
| فیروزه‌ای تأکید | `#7fe0d8` (با متن سرمه‌ای) |
| متن | `#eaf2fb` |

**نکتهٔ کنتراست:** `#b8912f` با متن سفید فقط **۲.۹۵** بود (زیر AA). برای دکمه‌ها `#8a6a12` استفاده شد (۵.۰)؛ روی فیروزه‌ای روشن، متن `#0a1526`.

### دارایی‌های تصویری
- **آیکون اپ:** از تصویر تولیدشدهٔ کاربر (نشان سپر + سه ستون شیشه‌ای) → `icon-192/512`، نسخهٔ maskable با حاشیهٔ ۹٪، `apple-touch-icon`، `favicon.ico`.
- **پس‌زمینه:** `datam_bg.webp` + `datam_bg.jpg` (۱۶۰۰×۹۰۰، گرادیان سرمه‌ای + ستون‌های محو).
- **بنرها:** `assets/b01..b04.webp` (۶۷۶×۳۷۲) = گرادیان سرمه‌ای + کارت آیکون با سایه.
- **۱۲ آیکون داخلی `a01..a12`:** عیناً از gold11 (خط‌نگاری طلایی، هماهنگ با پالت) — در صورت ارسال شیت اختصاصی، فقط جایگزین می‌شوند.

### اتصال اکوسیستم
| مسیر | تغییر |
|---|---|
| `index.html` (پورتال) | کارت `{id:'gold12'}` + `path.includes('/gold12/')` |
| `sw.js` | ۳۰ فایل gold12 در `ASSETS`، کش `emarat-portal-v152` |
| `monitor/index.html` | `MONITOR_HISTORY_KEYS[12]="datam_history"`، `peakKeys[12]="datam_peakNumber"`، `getAppPercentData` id 12، حلقه‌های `appId <= 12`، `GROWTH_APPS` |
| `profit-calculator/calc2.html` + `total.html` | منبع `datam_percents` |
| `monthly-deposit/index.html` | `APP_PERCENT_LABELS[12]` + نام صندوق + حلقه‌های `<= 12` |
| `detective/index.html` | اپ `gold12` با ۶ کلید بکاپ |

### 🐛 دو باگ واقعی که در همین ساخت رفع شد
۱. **آرایه/شیء ناسازگار در `datam_percents`:** ماشین‌حساب وقتی کلید خالی بود آرایهٔ خام می‌نوشت و `percent.html` (که `data.percents` می‌خواند) همهٔ رکوردها را **صفر** نشان می‌داد.
   - درمان: `percent.html` حالا آرایهٔ خام را هم می‌پذیرد؛ `syncPercentToList` اگر کلید نبود، قالب شیءمحور می‌سازد.
   - درمان مکمل: دیدبان برای اپ‌های ۱۱ و ۱۲ هر دو قالب را می‌خواند (`Array.isArray(parsed) ? parsed : parsed.percents`).
۲. **نوار تب‌ها از عرض صفحه بیشتر بود** (۴۱۴px در ۳۹۰px) و تب «مدیریت رشد» بریده می‌شد.
   - درمان: `overflow-x:auto` + `flex:0 0 auto` + `min-width:84px` (اسکرول افقی بدون اسکرول کل صفحه).

### تست‌های انجام‌شده
| تست | نتیجه |
|---|---|
| ۵ صفحه، صفر خطای JS و صفر تصویر خراب | ✅ |
| ۴ تب پوسته (iframe) لود شدند | ✅ |
| محاسبه → `datam_percents` با ساختار شیء + نمایش در تب درصد | ✅ |
| کنتراست (WCAG) | ✅ فقط مثبت کاذب (متن گرادیانی/ایموجی) |
| `scripts/check-refresh-button.py` | ✅ |
| وابستگی خارجی (CDN) | ✅ صفر |
---

## 📥 تب «دانلود کامل کانال» در سپر دانلود (`restricted/`) — v153

### هدف
یک کانال (عمومی `@name`، لینک دعوت `t.me/+hash`، یا شناسهٔ عددی) بده → **همهٔ رسانه‌هایش** به کانال مقصد خودت منتقل شود.

### لایه‌ها
| فایل | نقش |
|---|---|
| `restricted/index.html` | تب پنجم `#tabBtn5` / `#tabContent5` + آمار زنده + کنسول |
| `restricted/bot/server.py` | `POST /api/channel` → جاب `channel` (env: `CHANNEL_DUMP_MODE`, `CHANNEL_LIMIT`, `CHANNEL_LEAVE`) |
| `restricted/bot/download_single.py` | `process_channel_dump()` + `_resolve_channel_entity()` + `_download_and_send_media()` |

### تصمیم‌های تأییدشدهٔ کاربر
1. مقصد: **کانال تلگرام خودش** (`-1003757877147`) — بدون ZIP.
2. محتوا: **همه‌چیز** (عکس، ویدیو، گیف، فایل، صوتی، ویس، ویدیوپیام، استیکر). فقط پیام متنی رد می‌شود.
3. سقف: پیش‌فرض **۱۰۰۰** (کادر قابل تغییر).
4. لینک دعوت خصوصی: **عضو شو → دانلود → خارج شو** (تیک «عضو بمان» هم هست).
5. کانال قفل‌دار (`has_protected_content`): پیام واضح، بدون اتلاف وقت.
6. قطع شدن: **ادامه از همان‌جا** با `restricted_channel_state.json`.

### نکات فنی مهم
- **کپی سریع اول، دانلود/آپلود پشتیبان:** `msg.copy(dest)` تقریباً فوری است و دیسک مصرف نمی‌کند؛ اگر تلگرام رد کرد، `download_media` + `send_*` (یکی‌یکی، با پاک‌کردن فایل) انجام می‌شود. هرگز دسته‌ای روی دیسک نمی‌نشیند.
- **گرم‌کردن مقصد:** قبل از ارسال، یک پیام ساده به مقصد می‌رود + ۲ ثانیه صبر (رفع `Peer id invalid`).
- **ضدتکرار:** `file_unique_id` در `state.done` (سقف ۵۰۰۰ شناسه).
- **FLOOD_WAIT:** صبر به‌اندازهٔ مقدار خطا + ۲ ثانیه، بعد یک تلاش دوباره.
- **فقط با سشن اکانت شخصی کار می‌کند** — ربات API تاریخچهٔ کانال را نمی‌خواند.
- **`get_chat_history(limit=0)`** یعنی بدون سقف؛ خودمان با شمارش رسانه و `max_scan = max(limit*12, 3000)` مهار می‌کنیم.
- **Railway فایل‌سیستم موقتی است:** فایل وضعیت فقط تا زنده بودن کانتینر می‌ماند؛ برای ادامهٔ واقعی بین دیپلوی‌ها باید Volume وصل شود.

### رابط کاربری
- `.tab-nav` از `flex` به **grid سه‌ستونی** (و ۵ ستون از ۳۶۰px به بالا) تغییر کرد، چون ۵ دکمه در یک ردیف ۳۵px سرریز افقی می‌ساخت.
- همهٔ کنترل‌ها ≥ ۴۴px (استثنا: خودِ چک‌باکس ۲۴px که لیبلش کلیک‌پذیر است).

### تست
- **۱۸/۱۸** تست بک‌اند با کلاینت تلگرام جعلی (`process_channel_dump`): کپی، ضدتکرار، سقف، ادامه از offset، کانال قفل‌دار، مسیر پشتیبان، FLOOD_WAIT، ماندن/خروج از کانال.
- **۲۳/۲۳** تست مرورگری (Puppeteer): ۵ تب، بدون سرریز در ۳۲۰..۱۲۸۰px، بدنهٔ درست `/api/channel` (url/limit/targetChannel/keepMembership + هدر توکن)، آمار زنده از لاگ سرور، صفر خطای کنسول.

`CACHE_NAME` → `emarat-portal-v153` · آینهٔ اندروید (`restricted/android/.../assets/restricted/index.html`) همگام شد.

### 🔓 حالت ZIP برای کانال‌های «قفل ذخیره‌سازی» (v154)
- **مسئله:** `copy` و `forward` در کانال قفل‌دار همیشه بلاک است؛ ولی `download_media` (مسیر `upload.getFile`) با سشن شخصی در بیشتر کانال‌ها **کار می‌کند** (کاربر خودش تست کرد و شد).
- **رفتار جدید:** کانال قفل‌دار دیگر رد نمی‌شود؛ **خودکار** به حالت ZIP می‌رود. تیک دستی `#channelZipMode` هم هست + `#channelZipMaxMb` (پیش‌فرض ۲۰۴۸، سقف مجاز ۱۹۰۰).
- **جریان:** هر پیام → `download_media` در پوشهٔ موقت → جمع‌آوری → `zipfile` با `ZIP_STORED` (فشرده‌سازی DEFLATE روی ویدیوی فشرده فقط CPU می‌سوزاند) → تقسیم خودکار به `part01/part02/...` اگر از سقف حجم رد شد → `send_document` → پاک‌کردن پوشه.
- **`links.txt`:** داخل زیپ، یک خط برای هر رسانه: `<لینک پیام> | نوع | دانلود شد / قفل‌ناموفق`. لینک از `msg.link` و در نبود آن `t.me/c/<id>/<msg>` ساخته می‌شود.
- **اگر دانلود هم بلاک شد:** شمارندهٔ `blocked` بالا می‌رود، زیپی ساخته نمی‌شود و پیام صریح «هیچ فایلی دانلود نشد» می‌آید (لینک‌ها در گزارش ثبت شده‌اند).
- **کانال عادی:** رفتار قبلی (کپی سریع `msg.copy`) دست‌نخورده ماند؛ ZIP فقط با تیک یا برای کانال قفل‌دار.
- **تست:** ۳۱/۳۱ بک‌اند (شامل ZIP، `links.txt`، قفل خودکار، دانلود بلاک‌شده، سقف حجم، پاک‌شدن پوشهٔ موقت) · ۲۷/۲۷ مرورگر (وجود کنترل‌ها + `zipMode`/`zipMaxMB` در بدنهٔ `/api/channel`).
- `CACHE_NAME` → `emarat-portal-v154`.

### 🚑 باگ «۷۵ فایل دانلود شد ولی زیپ نرسید» (v155)
**نشانه:** پیام پایانی: «📦 زیپ ارسال‌شده: *0* از *1* بخش» و هیچ فایلی در کانال مقصد.
**ریشه:** `send_document` استثنا می‌داد و ما فقط `print` می‌کردیم → خطا در کنسول گم می‌شد، فایل هم پاک می‌شد و `done`/`offset` جلو رفته بود، یعنی **اجرای بعدی همان ۷۵ فایل را برای همیشه رد می‌کرد**.
**درمان (چهار لایه):**
1. **زنجیرهٔ تحویل `_deliver_file`:** userbot→کانال → userbot→پیوی مالک → Bot→کانال → Bot→پیوی. اولین موفق برنده است و مقصد در لاگ نوشته می‌شود.
2. **کپشن امن `_caption_safe`:** کاراکترهای `* _ ` [ ] { } < > #` از عنوان کانال حذف می‌شوند (Pyrogram به‌صورت پیش‌فرض Markdown پارس می‌کند و عنوان دارای `_` باعث `can't parse entities` می‌شود → ارسال کامل شکست می‌خورد).
3. **خطا در گزارش:** متن خطا داخل پیام پایانی تلگرام می‌آید (قبلاً فقط کنسول).
4. **برگشت وضعیت:** اگر هیچ بخشی تحویل نشد، `done`های همان اجرا حذف و `offset_id` به ابتدای اجرا برمی‌گردد → اجرای بعدی دوباره دانلود می‌کند (هیچ فایلی گم نمی‌شود).
**ریست دستی:** `POST /api/channel/reset` با `{link}` (یا خالی = همه). دکمهٔ «♻️ صفر کردن آمار و وضعیت» در تب ۵ همین را صدا می‌زند؛ بدون آن، وضعیت قدیمی باعث می‌شود اجرای بعدی فایل‌های تحویل‌نشده را رد کند.
**تست:** ۳۹/۳۹ بک‌اند (شامل fallback به پیوی، کپشن پاک‌شده، برگشت وضعیت، ریست) · ۳۰/۳۰ مرورگر (شامل فراخوانی `/api/channel/reset` با توکن و لینک).
`SERVER_BUILD` → `2026-11-27-zip2` (قابل بررسی از `/health`).

### 🔀 باگ UX: لینک کانال در تب ۱ → «موفق» دروغین (v156)
**نشانه:** کاربر لینک `https://t.me/roooooozhin` را در تب **۱ (دانلود لینک)** زد؛ پیام‌ها گفتند «✅ دانلود و ارسال فایل عمومی تلگرام با موفقیت پایان یافت!» ولی **هیچ فایلی نیامد** — چون یک لینک کانال، پیام ندارد و موتور بی‌صدا «موفق» برمی‌گرداند.
**درمان دوطرفه:**
1. **فرانت:** `isChannelLink()` + `routeChannelLinkToTab5()` — اگر لینک در تب ۱ «کانال خالص» باشد (بدون شمارهٔ پیام)، خودکار تب ۵ باز می‌شود، لینک در کادر می‌نشیند، تیک ZIP روشن می‌شود و توست «🔀 این یک کانال است» می‌آید. هیچ درخواستی به `/api/download` نمی‌رود.
2. **بک‌اند:** `/api/download` برای لینک کانال **400** با پیام فارسی برمی‌گرداند (نه موفقیت قلابی). الگو: `^https?://(?:t|telegram)\.me/(?:\+[\w-]+|joinchat/[\w-]+|[A-Za-z0-9_]{4,})/?$`
**تست:** ۹/۹ روی الگوی واقعی استخراج‌شده از `server.py` · ۳۴/۳۴ مرورگر (انتقال تب، پرشدن کادر، تیک ZIP، صفر درخواست به `/api/download`).
`SERVER_BUILD` → `2026-11-27-zip3` · `CACHE_NAME` → `emarat-portal-v156`.

---

## 🌊 اپ «ثبت درصد ۱۳» — سهم آب (gold13/)

### هویت
- **پوشه:** `gold13/` (کلون از `gold12` — جدیدترین اپ)
- **`<title>`:** `ثبت درصد 13 · آب` | **`manifest.name`:** `ثبت درصد 13`
- **برند درون‌برنامه:** «آب» + زیرعنوان «مهندسی توسعه آب آسیا · سهام · فرابورس»
- **پالت:** اقیانوس عمیق (`#04121f`, `#06202f`, `#0b2c42`, `#0d3348`, `#0f3c55`) + فیروزه‌ای (`#3fc9e6`, `#1f9fc4`, `#8ce6f7`, `#7fe8ff`) + سبز تیرهٔ دکمه‌ها (`#0e6a86`)
- **کلیدهای ذخیره‌سازی (یکتا):** `abasia_percents` (شیء: percents/trash/goal/notes/highlightedStates/periodTarget/achievedPeriods)، `abasia_history`، `abasia_baseNumber`، `abasia_peakNumber`، `abasia_prices_v1`، `abasia_percents_statsOpen`
- **IndexedDB:** `GrowthDB_gold13` | **`data-app`:** `gold13` در هر ۵ صفحه

### 🎨 هنر (کامل دست‌ساز با Pillow — بدون هیچ تصویر بیرونی)
- **آیکون:** قطرهٔ آب شیشه‌ای با سه ستون صعودی داخلش؛ رندر ۲۰۴۸px و کوچک‌سازی LANCZOS به ۵۱۲/۱۹۲/۱۸۰/۶۴/۳۲/۱۶.
  - قطره با **هندسهٔ مماس واقعی**: `L = 1.78R`، `θ0 = acos(R/L)`، کمان از `θ0` تا `2π-θ0` → نوک تیز طبیعی و ته گرد (نه مثلث چسبانده).
- **پس‌زمینه:** `abasia_bg.webp` + فالبک `.jpg` (گرادیان اقیانوس + پرتوهای نور + موج + حباب + شبکهٔ نقطه‌ای محو).
- **۴ بنر:** `assets/b01..b04.webp` (کارت آیکون + موج + ستون‌های کوچک).
- **۱۲ آیکون داخلی:** `assets/a01..a12.png` — گلیف توپر با گرادیان فیروزه‌ای و هالهٔ نرم:
  `a01` لیست/دفتر · `a02` ستونی · `a03` برچسب · `a04` رشد · `a05` سکه/درصد · `a06` ماشین‌حساب · `a07` مدال · `a08` بالا · `a09` بازگشتی · `a10` پایین · `a11` قله · `a12` ابر+فلش (بکاپ)

### 🐛 سه باگ واقعی که در همین کار پیدا و رفع شد
۱. **علامت منفی برعکس رندر می‌شد** (`0.80%-` به‌جای `-0.80%`): در RTL، عدد و `%` جابه‌جا می‌شوند.
   **درمان:** `dir="ltr"` روی مقدار فهرست + کلاس `.ltr-num { direction:ltr; unicode-bidi:isolate }` روی جمع‌ها و هدف + `direction:ltr` روی `.stat-value`.
۲. **هدفِ عددی کل آمار را صفر می‌کرد** (باگ خاموش): اگر `goal` فقط یک عدد باشد (بکاپ قدیمی/نسخهٔ قبلی)، `goal.target.toFixed` خطا می‌داد، `updateGoalProgress` می‌شکست و **`updateStats` هرگز اجرا نمی‌شد** → تعداد/جمع/مرکب همه صفر، بدون هیچ پیام خطا.
   **درمان:** `normalizeGoal()` در `loadData` (عدد/رشته → `{target, setAt:0}`) + گارد `!isFinite(goal.target)` در `updateGoalProgress`.
۳. **نوار تب‌ها ۲۸px سرریز داشت** در ۳۹۰px: `flex: 0 0 auto` + فونت ۰.۸۲rem.
   **درمان:** `flex: 1 1 auto` + `font-size: 0.75rem` + مدیاکوئری `≤375px` → سرریز صفر در ۳۶۰/۳۹۰/۴۱۴.

### 🔌 اتصال اکوسیستم
| مسیر | تغییر |
|---|---|
| `index.html` (پورتال) | کارت `{id:'gold13', title:'ثبت درصد 13', icon:'gold13/icon-192.png'}` + `/gold13/` در مسیرهای مجاز |
| `sw.js` | ۳۰ دارایی gold13 + `CACHE_NAME = emarat-portal-v159` |
| `monitor/index.html` | `13: "abasia_history"` / `13: "abasia_peakNumber"` (۴ نقشه)، `appId <= 13` (۳ حلقه)، بلوک `app13Raw`، `GROWTH_APPS`، فهرست بکاپ/یادداشت |
| `profit-calculator/calc2.html` | گزینهٔ `abasia_percents` + برچسب + آرایهٔ خالی |
| `profit-calculator/total.html` | برچسب منبع |
| `monthly-deposit/index.html` | `APP_PERCENT_LABELS[13]` + `13: 'مهندسی توسعه آب آسیا'` + حلقه‌های `<= 13` |
| `detective/index.html` | بلوک اپ `gold13` با کلیدهای `abasia_*` |

### ✅ نتایج تست (Puppeteer + Chromium)
- ۵ صفحه: صفر خطای JS، صفر تصویر خراب، صفر سرریز افقی، `refresh-button.js` دقیقاً ۱ بار.
- ثبت دستی درصد → `abasia_percents` با ساختار کامل؛ ماشین‌حساب → `abasia_history` + همگام‌سازی خودکار با تب ثبت درصد (`source: 'manual'`).
- کنتراست: ۵۲ عنصر سنجیده شد، **کمترین ۵.۴۷** (حد AA = ۴.۵)، هیچ عنصر زیر AA.
- ۶ صفحهٔ اکوسیستم (پورتال/دیدبان/calc2/total/واریز/کارآگاه) بدون خطا و با ارجاع درست به gold13.

### ⚠️ نکتهٔ تست
اگر در تست `localStorage` را پاک کنید و دوباره seed کنید، `storage-guard.js` ممکن است یک‌بار کلیدهای ازدست‌رفته را از IndexedDB بازگرداند و **صفحه را رفرش کند**؛ در آن پنجرهٔ کوتاه، آمار صفر دیده می‌شود. برای تست پایدار از **کانتکست تازهٔ مرورگر** (`createBrowserContext`) استفاده کنید.

---

## 📅 خلاصهٔ ماهانهٔ درصدها — دکمهٔ کم‌پیدا + حباب هر ماه (`monthly-bubbles.js`)

### چه می‌کند
یک دکمهٔ **کوچک و کم‌پیدا** (۴۴×۴۴، شفافیت ۰٫۳۴، پایین-چپ با `bottom: 92px`) در صفحهٔ «ثبت درصد» ۹ اپ اول (`gold`..`gold9`) می‌گذارد. با لمس آن، مودالی باز می‌شود که برای **هر ماه شمسی**:
- تعداد روزهای **مثبت** (🟢) و **منفی** (🔴) را می‌گوید،
- **درصد کل همان ماه** را زیر حبابِ آن ماه نشان می‌دهد (جمع خطی، با علامت و رنگ).

هیچ داده‌ای نمی‌نویسد؛ فقط `localStorage` را می‌خواند. پس صفر ریسک برای دادهٔ کاربر.

### نصب (یک خط، قبل از `</body>`)
```html
<script src="../monthly-bubbles.js" data-key="baharan_percents" data-accent="#a3b544"></script>
```
| اپ | `data-key` | `data-accent` |
|---|---|---|
| gold | `gold_percents` | `#d4af37` |
| gold2 | `kian_percents` | `#38bdf8` |
| gold3 | `stock____________tas9yl_new_unified` | `#60a5fa` |
| gold4 | `mofid_atie_percents` | `#22c55e` |
| gold5 | `energy_fund_synergy` | `#47cfb1` |
| gold6 | `cement_factory_percents` | `#3bc9b0` |
| gold7 | `ahang_kian_percents` | `#a78bfa` |
| gold8 | `pharma_kian_percents` | `#14b8a6` |
| gold9 | `baharan_percents` | `#a3b544` |

### مقاوم‌سازی داده (درس‌های قبلی این مخزن)
- **هر دو شکل ذخیره** پشتیبانی می‌شود: آرایهٔ خام و `{percents:[...]}` (اپ‌های شیءمحور).
- مقدار از `value` یا `percent` خوانده می‌شود؛ ارقام فارسی/عربی و `٬`/`،` نرمال می‌شوند.
- تایم‌استمپ: عدد میلی‌ثانیه، عدد ثانیه‌ای، رشتهٔ ISO و رشتهٔ عددی — همه پشتیبانی می‌شوند؛ مقادیر بیرون از ۲۰۰۰..۲۱۰۰ **دور ریخته** می‌شوند (همان دام «تاریخ خراب → نمودار سفید»).
- ماه شمسی با `Intl.DateTimeFormat('fa-IR', {year, month:'long'})` گرفته می‌شود (نه الگوریتم دستی).

### طراحی
- حباب ۱۰۴px: رنگ `data-accent` + هایلایت شعاعی + سایهٔ داخلی → کرهٔ هم‌رنگ (بدون سیاهیِ ته).
- زیر حباب: درصد کل ماه با `dir="ltr"` (علامت منفی سرِ جای خودش) و رنگ سبز/قرمز/خاکستری.
- بالای مودال سه چیپ: «N ماه دارای داده»، «X روز مثبت»، «Y روز منفی».
- بستن با `✕`، کلیک روی پس‌زمینه، یا `Escape`. فوکوس بعد از بستن به دکمه برمی‌گردد.
- آیکون دکمه **SVG** است (نه ایموجی) تا در هر WebView رندر شود.

### 🚨 تله‌ای که در تست گرفته شد
`storage-guard.js` یک توست تمام‌عرض در `bottom: 12px` با `z-index: 2147483001` می‌سازد و **روی دکمهٔ ما می‌افتاد** (Puppeteer: «Node is covered by <div#emarat-storage-toast>»). درمان: `bottom: 92px`.

### ✅ تست (Puppeteer، ۳۹۰px)
۹ اپ × (seed دو ماه داده) → دکمه ۴۴×۴۴ ✓ · شفافیت ۰٫۳۴ ✓ · حباب ۱۰۴px ✓ · جمع ماه `+2.30%` و `-1.00%` ✓ · شمارش ۳ مثبت/۲ منفی و ۱/۱ ✓ · سرریز افقی صفر ✓ · `Escape` می‌بندد ✓ · صفر خطای کنسول ✓.
کنتراست: ۱۹ عنصر، **کمینه ۶٫۸۱** (حد AA = ۴٫۵).

### اتصال
`sw.js` → `'./monthly-bubbles.js'` در `ASSETS` + `CACHE_NAME = emarat-portal-v160` · آینهٔ اندروید (`gold4`, `gold5`, `monthly-bubbles.js`) همگام شد.

## 🎮 padafand — سندباکس پدافند هوایی (`padafand/index.html`)

- تک‌فایل Three.js؛ حالت‌ها با `?mode=air|tank|battle`؛ انتشار روی GitHub Pages.
- درجه (۱..۵۰) فقط با تلاش در نبرد: `addXP` → `rankOfXP`؛ هیچ ارث‌بری درجه در ادیتور نیست.
- ارتقا = «تعمیر میدانی»: `startFieldRepair` (۲.۴ ثانیه، ۵۰٪ جان، بدون شلیک در این مدت، فقط هم‌جبهه‌ها) و `tickFieldRepairs` در `animate`.
- جبهه: `playerSide` ("def"/"atk") + `setSide` (دکمه HUD و `F2`)؛ `isAlly` و HUD درجه را جابه‌جا می‌کند. پدافند فقط در جبههٔ مهاجم به بازیکن شلیک می‌کند (نشانه‌روی زمینی کند/کم‌برد؛ موشک‌انداز و رادار هدف زمینی نمی‌گیرند).
- لاشه‌ها (`wrecks`) دائمی‌اند: `flattenWreck` با اصابت راکت/گلوله/موشک (و `flattenWrecksNear` برای موشک سنگین) آن‌ها را «یک‌سان با خاک» می‌کند؛ در آرامش (`combatThreatActive` نادرست، ۲۰ ثانیه) هر ۸ ثانیه یک لاشه برای تمرین منفجر می‌شود.
- سیو اختیاری: کلید `padafand_save_on` + `padafand_save_v1` در localStorage؛ پیش‌فرض خاموش، autosave هر ۳۰ ثانیه، `applySave/collectSave` فقط در حالت هم‌نام، در `battle` غیرفعال.
- تست: Puppeteer + `page.evaluateOnNewDocument` برای جایگزینی `requestAnimationFrame` با `__step(n)` — بدون آن، تست‌ها با vsync واقعی فوق‌کند و timeout می‌دهند. `protocolTimeout` را بالا ببر.

### واقع‌گرایی حالت‌ها
- **تانک**: `SHELL_G` + `ballisticVelocity` (قوس و زمان پرواز واقعی)، `TANK_ARMOR` و `armorHit` (نقاط: برج/بدنه/پهلو/عقب/شنی + زاویهٔ برخورد و سرخورد)، مهمات محدود `t.ammo` (AP/HE، بارگذاری ۷.۴s تانک و ۰.۵s نفربر)، `speedMul` (زمین‌گیر)، `gunOutT` (قفل توپ)، `burning` (سوختن). تانک‌ها اول تانک دشمن را می‌زنند (duel).
- **آرپی‌جی**: `fireRPG` با حداقل برد مسلح‌شدن (۲۲)، پس‌زدگی، مهمات و بارگذاری ۱۰–۱۴s.
- **گرد میدان**: `spawnDust/dustFactor/updateDust` دقت تانک، آرپی‌جی و تیراندازی پیاده را کم می‌کند.
- **نبرد پایگاه**: `LB_WEAPONS` (تفنگ/مسلسل/نارنجک)، `lbArcs` (نارنجک و خمپارهٔ ۶۰mm با قوس واقعی)، پوشش یک‌طرفه (`lbCoverFacing`)، گیر مسلسل، بارگذاری بر اساس سلاح.

### بازسازی سرباز و میدان (نسخهٔ ۲)
- **مش مفصل‌دار**: `createSoldierMesh` با ژیپ/زانو و شانه/آرنج (`userData = {legs, knees, arms, elbows, head, torso, rifle}`). حالت‌های قدیمی که فقط `legs[i].rotation.x` را می‌چرخانند همچنان کار می‌کنند.
- **ژست‌ها**: `lbPoseCrouch(s, up)` زانو را خم می‌کند و پا را روی زمین نگه می‌دارد: `mesh.y = 0.04 - 0.86*(1-cos θ)`؛ زانو `-2θ`. هرگز `position.y = -0.62` نگذارید (باگ «شناور زیر زمین»).
- **جسم‌دار بودن**: `lbSoldierBlocked(x,z)` در حرکت بازیکن چک می‌شود (شعاع ۰.۶۲، مجروح‌ها مانع نیستند).
- **دویدن**: `Shift` یا جوی‌استیک کامل (`mag>0.93`)، `lbStamina` (۰..۱) با نوار `lb-stamina`، سرعت ۴.۶ → ۸.۰۵. `WASD/جهت‌ها` هم حرکت می‌دهند (`lbKeys`).
- **حباب فکری**: `lbSay(s, text)` + `LB_LINES` (contact/hit/suppress/kill/downed/allyDown/lowAmmo/reload/grenade/mortar/cmd*/victory/defeat/idle)؛ حداکثر ۳ حباب هم‌زمان، `s.talkT` برای فاصلهٔ گفتار، `lbUpdateBubbles` ارتفاع ۳.۲ بالای سر.
- **فرمانده**: در `lbCommanderStep` پشت خط گشت می‌زند، شعاع ۱۴ متر «روحیه» می‌دهد (`s.cmdBoost = 1.14` → دقت بیشتر و سرکوب سریع‌تر فروکش می‌کند)، `lbFocus[side]` ضعیف‌ترین دشمن را نشانه می‌کند و `lbPickTarget` آن را ترجیح می‌دهد، دستورش را با حباب اعلام می‌کند.
- **گلولهٔ دیدنی**: `lbTracerGeo` ۰.۱×۰.۱ با متریال additive، عمر `0.24 + dist/900` و فلش دهانهٔ شلیک (`spawnParticle` روشن) در `lbSpawnTracer`.
- **سیو نسخه ۲**: `collectSave` حالا `battle` را هم می‌فرستد (`lbCollectBattle`/`lbApplyBattle` داخل IIFE و `window.__lb.collect/apply`). `applySave` نسخه ۱ و ۲ را می‌پذیرد؛ وضعیت هر سه حالت ذخیره می‌شود. `collectSave` پیش از `requestAnimationFrame` صدا زده می‌شود، پس `window.__lb` آماده است.
- **تست**: هوک‌های `window.__lbDbg` (units/commanders/say/soldierBlocked/sprint/stamina/tracers/bubbles/focus/collect/apply) و `window.__dbg` (saveGame/applySave) در کپی تست؛ بررسی پا با `geometry.boundingBox.applyMatrix4(o.matrixWorld)`.


### پالایش نبرد (نسخهٔ ۳) — نور، ژست، خمپاره، فرمانده، مجروح
- **نور گلوله**: فلاش بزرگ حذف شد؛ فقط `spawnParticle` کوچک ۰.۱۲ / ۰.۰۴۵s در `lbSpawnTracer`. لرزش دوربین نبرد با ضریب ۰.۷ و `shake` انفجار خمپاره ۰.۴ / نارنجک ۰.۱۶.
- **اثر اصابت همه‌جا**: `LB_SURFACE` + `lbImpact(point, kind)` + `lbRayEnd(from, to)` (اسلب‌تست سنگرها + زمین). هر شلیک تا اولین سطح کلیپ می‌شود؛ سنگرِ خودی (شعاع `thickness+2.4`) نادیده گرفته می‌شود تا گلولهٔ بازیکن به سنگر خودش نخورد.
- **ژست خم**: مچ پا با `m.rotation.x = -0.12 - 2.15c` و زانو `-2θ` هم‌تراز شد؛ تفنگ `rifle.rotation.x = π/2` تا لوله هم‌راستای ساعد رو به جلو باشد.
- **نوار جان**: `scale 0.58` و `lookAt(camera.position)` در `lbPlaceBars` (بدون این، از نمای طولی ناپدید/چشمک می‌شد).
- **خمپاره‌انداز**: `lbBuildMortarTeam(side)` (لوله/دوپایه/مهمات/۲ خدمه، لوله با `rotation.x = -dirZ*0.55` به سمت دشمن)، `lbMortarMission(side)` + `lbMortarStep(dt)` با حالت‌های idle→setup→load→fire→pack؛ `lbLaunchMortar` از دهانهٔ لوله. راه‌اندازی خودکار در `lbUpdate` برای هر دو طرف (`lbMortarT`). در `lbTeardown` باید `lbMortars.ally/enemy = null` شود.
- **پراکندگی**: `lbMortarTarget` سه ناحیه (نزدیک خط دشمن، زمین باز وسط، ۱۶–۴۲ متر پشت خط) + ۳۲٪ مستقیم روی سنگر؛ انفجار به سنگرهای تا شعاع+۲ آسیب می‌زند.
- **فرمانده مسلسل‌دار**: مسلسل جای تفنگ (`rifle.visible=false`)، سنگر‌به‌سنگر بین سنگرهای ۶–۲۶ متری، رگبار ۶–۱۰ تیر (`lbCommanderShot`)، ترجیح کسی که هم‌جبهه‌ها را می‌زند (`lbCommanderTarget` → `score += 0.55`)، و کم‌کردن سرکوب هم‌رزم‌ها با `lbSay(cm, lbLine("rally"))`.
- **کشیدن مجروح**: `lbDragStep(dt)` — مجروح خودش ۰.۳ m/s می‌خزد؛ هم‌رزم (جان >۵۵٪، نه در حال تیراندازی) با فاصلهٔ <۹ متر او را ۱.۰۵ m/s تا ۱۶ متری درمانگاه می‌کشد؛ واحدِ `s.dragging` از AI معمولی معاف است. خطوط جدید: `rally`, `drag`, `dragged`.

## نسخهٔ v3.2 (کامیت 5ac0bcc — شاخهٔ محلی، هنوز push نشده)
- **بالستیک واقعی**: `lbSpreadDir(from, aim, sigma)` (گاوسی روی راست/بالای جهت)، `lbUnitOnRay` (کره‌های سر ۱.۶۲ / شانه ۱.۴ / تنه ۱.۰۸ / پا ۰.۶ × `1-0.42*poseC`)، `lbSphereOnRay`, `lbResolveShot` (اولین برخورد: سنگر/زمین/بدن/بازیکن + `lbBulletMark`). دیگر `Math.random() < chance` برای اصابت وجود ندارد.
- **خودی‌گیر**: در `lbShoot`/`lbPlayerFire` اگر `victim.side === side` باشد گلوله می‌ایستد و آسیب نمی‌زند. AI اگر هدف پناه گرفته (`peek<0.4` و فاصله از سنگرش <۱.۹) شلیک نمی‌کند.
- **قانون زمین**: `lbFootBottom` پایین‌ترین گوشهٔ جعبهٔ چکمه (۰.۲×۰.۱۲×۰.۳) را با زنجیرهٔ لگن ۰.۸۶/−۰.۴۴/زانو حساب می‌کند؛ `lbLieOffset` برای خوابیده یک‌بار Box3 می‌گیرد؛ `lbSettle(mesh)` تنظیم نهایی و برای فرمانده هر فریم. تست: ۱۲۰۱ نمونه، همهٔ حالت‌ها ۰.۰۰ ±۰.۰۱.
- **جبههٔ دوطرفه**: `lbFlipSide()` (playerSide==="atk")، `lbSideSign(side)`، `lbSideYaw(side)`؛ همهٔ zهای میدان با sign بازنویسی شدند (سنگر، پایگاه، خمپاره، فرمانده، اسپاون بازیکن، outPos). `setSide` در `battleMode` با `window.__lb.restart()` میدان را آینه می‌کند. تست: پس از F2، بازیکن z ۱۲۷→۷۳ و ally/enemy جابه‌جا.
- **انیمیشن خدمهٔ خمپاره**: `lbMortarStep` حالا `pose(c, up, reach, lean)` دارد + `tm.shell` (گلولهٔ جابه‌جاشونده) + `tm.recoil` (لوله عقب می‌رود)؛ حالت‌ها idle→setup→load→fire→pack با آپ‌دیت هر فریم.
- **جای گلوله**: `lbBulletMark(point, dir, kind)` + `lbUpdateMarks(dt)`؛ استخر ۱۷۰ تایی، محو در ۶ ثانیهٔ آخر، عمر ۶۰–۱۰۰ ثانیه؛ زمین افقی، سنگر رو به تیرانداز.
- **تعدیل تلفات**: rifle dmg ۵.۵، mg ۴.۲، افت فاصله `1-d/300`، `lbDown` روی torso≤۲۴/blood<۲۲/condition<۰.۲۴، bleed کمتر، خمپاره dmg ۱۲ شعاع ۶.۲ و فاصلهٔ مأموریت ۲۶–۴۶ ثانیه. تست ۲۰ ثانیه: ۲۳ سالم، ۱ زمین‌افتاده، ۰ کشته.
- **نسخهٔ کش**: `BUILD = {id, tag}` در ماژول + `padafand/version.json`؛ `#menu-ver` پایین منوی اول با دکمهٔ `#ver-check` (fetch no-store، در mismatch پارامتر `?v=` می‌گذارد و reload می‌کند).
- **push فقط با om2025p**: `$GITHUB_TOKEN` این سندباکس مال `om2037` است (روی ریپو فقط pull → 403). متغیر درست `$GH_TOKEN` است که مال `om2025p` با admin/push. دستور push:
  `git -c credential.helper= push "https://x-access-token:${GH_TOKEN}@github.com/om2025p/8gfrswwwvvv853ftygd444---hgcfhooodd.git" HEAD:refs/heads/<branch>`
  (توکن را در `.git/config` یا remote ذخیره نکن؛ هر بار همین شکل.)
- **PR #286 merge شد** (squash، کامیت `7560430`)، نسخهٔ زندهٔ `main` با لوکال md5 یکسان، `version.json` = v3.2 / 2026-12-23.5.

## نسخهٔ v3.3 (PR #287 merge شده — کامیت `68f0fc4`)
- **اهداف نرم `lbSoft`**: پزشک‌های برانکارد (۴ تیم × ۲، hp ۵۵) و خدمهٔ خمپاره (۲×۲، hp ۵۰) در `lbBuildMortarTeam` و `createStretcher` ثبت می‌شوند. `lbSoftOnRay` در `lbResolveShot` قبل از `lbUnitOnRay` چک می‌شود و `res.soft` برمی‌گرداند؛ `lbHurtSoft`/`lbKillSoft`/`lbReviveSoft`.
- **توقف تیم**: هر دو پزشک بیفتند → `st.reviveT = 42` (در `lbUpdateStretchers` شمارش و احیا)؛ هر دو خدمه بیفتند → `tm.state = "disabled"` با `tm.disabledT = 46` (شاخهٔ اول `lbMortarStep`، `continue` قبل از منطق recoil).
- **وضعیت قرمز**: `lbRedAlert()` (گذشتن از `lbEnemyLineZ()` یا فاصلهٔ <۲۶ متر از `lbEnemyBaseZ()`). در `lbPickTarget` اول از همه `return "player"`؛ در ~۶۲۴۸ قبل از pick، `s.target` اجباری روی `"player"` ست می‌شود (وگرنه چون هدفِ زنده داشت هرگز عوض نمی‌شد). در `case "hide"` دشمن از سنگر بیرون می‌زند به سمت `playerPos` و سرعت `move` به ۴٫۳ می‌رسد.
- **سوراخ گلوله**: عمر ۳۰ ثانیه، محو در ۴ ثانیهٔ آخر، رنگ `0x2b2118` با شفافیت ۰٫۶۲. جهت از `normal` سطح (خروجی `lbResolveShot`: زمین = بالا، سنگر = افقی رو به تیرانداز) — دیگر از `kind` حدس زده نمی‌شود (باگ «رو به آسمان»).
- **کشندگی**: تفنگ ۸، مسلسل ۷، افت `1-d/400` با کف ۰٫۵۵، `lbDown` روی torso≤۳۰/blood<۲۸/cond<۰٫۳، خمپاره ۲۰/شعاع ۸/سالیو ۲–۳، فاصلهٔ مأموریت ۱۸–۳۲ ثانیه.
- **خدمه**: مهمات‌چی سمت +x (جعبهٔ مهمات)، `position.x` هنگام بارگیری ۰٫۹→۰٫۴، گوش‌گرفتن هنگام شلیک (arms ‎-۲٫۳).

## نسخهٔ v3.4 (PR #288 — کامیت `7eba508`)
- **سپر خودی**: `lbUnitOnRay(from, dir, maxT, shooter, ignoreSide)`؛ در `lbResolveShot` وقتی `aimPlayer` است با `ignoreSide = side` صدا زده می‌شود تا بدن هم‌سنگرها گلولهٔ هدف‌گرفته‌شده به بازیکن را نگیرد. (قبلاً ۱۲ دشمن دور بازیکن جمع می‌شدند و همهٔ گلوله‌ها در پشت هم‌سنگر می‌ایستاد — «هیچ تیری بهم نمی‌خورد».)
- **شکار**: در `case "hide"` شاخهٔ قرمز فقط وقتی `distanceTo(playerPos) > 11` به move می‌رود و نقطهٔ هدف ۷٫۵–۱۰٫۵ متری اطراف بازیکن است؛ نزدیک‌تر که شد `stateT` کوتاه می‌شود تا وارد peek/fire شود. اگر این شرط فاصله نباشد، هر فریم به move برمی‌گردد و هرگز شلیک نمی‌کند (باگ قبلی).
- `lbPlayerHits` شمارندهٔ اصابت به بازیکن (برای تست).
- تست: بازیکن در پایگاه دشمن → ۳ اصابت در ۲ ثانیه، جان ۱۰۰→۰ در ۶ ثانیه.

## نسخهٔ v3.5 (PR #289 — کامیت `9a68089`) — نمای دو‌بعدی تماشاگر
- **کلید `V`** → `lbSetSpectate(on)`: کلاس `lb-spec` روی `body` (CSS کراس‌هیر/HUD/شلیک/جوی‌استیک را مخفی می‌کند و نوار `#lb-spec` را نشان می‌دهد).
- **دوربین**: `lbCam2D` از نوع `OrthographicCamera`، `position=(x,90,z)`، `up=(0,0,-1)`، `lookAt(x,0,z)`؛ `lbSpec = {x, z, h=32}` = مرکز و نیم‌ارتفاع دید. زوم ۱۰–۸۰ متر با `wheel`، پن با `pointerdown/move` (درگ) و WASD/جهت‌ها (`lbSpecKeys`).
- **مهره‌ها**: `lbTokenFor(key, kind, side)` روی `lbTokenRoot` (فرزند `scene`) — دایره + فلش جهت + نوار جان؛ `lbSyncTokens()` هر فریم موقعیت/چرخش/رنگ را از `lbUnits`/`lbSoft`/`lbMortars` می‌خواند و مش‌های سه‌بعدی را `visible=false` می‌کند. کلید map = خود آبجکت واحد (پس با teardown خودکار بی‌مصرف می‌شود).
- **بازیکن بیرون از معادله**: `damagePlayer` → `if (lbSpectate) return;`، `lbRedAlert` → `if (lbSpectate) return false;`، `lbPickTarget` fallback بازیکن با `!lbSpectate`، و ورودی حرکت (`inX/inY/kx/ky`) صفر می‌شود.
- **رندر**: `renderer.render(scene, lbSpectate && lbCam2D ? lbCam2D : camera)`.
- HUD: `lbSpecHud()` شمارش سالم/زخمی/کشته + `lbAdvance` + `lbTime`.
- بازگشت: مش‌های سه‌بعدی `visible=true` و `lbTokenRoot.visible=false`.

## نسخهٔ v3.6 (PR #290 — کامیت `a58a6f0`) — موبایل + تلفات دائمی
- **دکمهٔ لمسی**: `#spec-open` (دایرهٔ ۴۴px، راست وسط، فقط `body.mode-battle` ) و `#lb-spec-btn` در HUD → `lbSetSpectate()`. خارج از نبرد فقط توست «فقط در میدان نبرد».
- **پینچ‌زوم**: `lbPtrs` (Map) + `lbPinch`؛ با دو اشاره‌گر `lbSpec.h *= lbPinch / span` (۱۰–۸۰ متر). `setPointerCapture` در try/catch.
- **نیروی جایگزین حذف شد**: `lbReserves` همیشه ۰، `lbReinforceStep` پاک شد (قبلاً `squad × 2.5` ذخیره برای هر طرف = تا ۳۰ سرباز اضافه).
- **بدون تیم تازه**: `st.reviveT` و `tm.disabledT` حذف شدند؛ `st.down` و `tm.state="disabled"` دائمی‌اند و `lbUpdateStretchers` تیم‌های `down` را رد می‌کند.
- `lbReviveSoft` حذف شد (بی‌استفاده). تخت فقط `downed` را می‌پذیرد؛ `!alive` از تخت پاک می‌شود.

## نسخهٔ v3.7 (PR #291) — درمانگاه عقب + حلقهٔ سنگر شنی + دو پزشک ثابت
- `LB_MED_BEHIND = 34` (قبلاً ۲۰). پایگاه‌ها: ally `z=157`, enemy `z=43`. `base.entry` روی درِ ورودی (`z ∓ 7.2`).
- `lbBuildCover(side, x, z, hpRatio, opt)`: `opt = { w, along }`؛ `along:"z"` گروه را ۹۰° می‌چرخاند و `width/thickness` برخورد را جابه‌جا می‌کند (`cov.span` = طول واقعی).
- `lbBuildBaseWalls(side)`: ۱۶ قطعه (جبهه ۴ با درِ ۴٫۶ متری، پشت ۴ با درِ تخلیه، پهلوها ۸ زیگزاگ در `x=±7.6`, `z` بین `±3.9`) → آرایهٔ جدا `lbBaseWalls` تا سنگر خط حساب نشود، ولی در `lbRayEnd`, `lbBlocked`, `lbCoverNear`, انفجار و آوار لحاظ می‌شود.
- `lbBaseDoctors(side)`: ۲ پزشک ثابت در `(±2.1, -0.4)` داخل چادر، `lbAddSoft({kind:"medic", team:null, base:true})`، جان ۶۰، کشته‌شدنی؛ انیمیشن کار در `lbAiStep`.
- تریاژ: در `lbUpdateStretchers` شاخهٔ `back`، اگر `!t.alive` بیمار روی برانکارد کنار در رها می‌شود (`state:"dead"`) و به تخت نمی‌رود.
- مهره‌های دو‌بعدی: `depthTest:false` + `g.renderOrder=20` تا سقف چادر پزشک‌ها را نپوشاند.

## نسخهٔ v3.8 (شاخهٔ `feat/pose-studio`) — استودیوی پوز سرباز
- کلید `P` یا دکمهٔ شناور `#pose-open` (🎛) → `lbPoseToggle()`؛ در حالت باز `body.pose-open` و `dt=0` (نبرد pause) و رندر روی `poseScene/poseCam`.
- `lbApplyPose(mesh, p)` همان ۱۵ فیلد درجه‌ای را روی رگ بازی می‌نشاند: `hipL/hipR`, `kneeL/kneeR`, `chest`, `lean`, `twist`, `shoulderL/shoulderR`, `elbowL/elbowR`, `headPitch`, `headYaw`, `rifle`, `drop`.
- `poseBook = { dir, poses[8] }` با ۸ جهت (هر ۴۵°)، `POSE_PRESETS` هشت‌تایی، `lbPoseExport/lbPoseImport` با ساختار `{version, kind:"pose-book", dirs:{...}, active}` و ذخیره در `localStorage["pd_pose_book_v1"]`.
- زمین‌گیری خودکار: `lbPoseGround()` با `Box3.setFromObject` + `updateMatrixWorld(true)` و آفست پایدار `poseGroundOff` (وگرنه پوز خمیده شناور می‌ماند).
- `lbPoseOverride` (دکمهٔ «اعمال روی سربازها») داخل `lbPoseCrouch` + `lbSnapFeet` اعمال می‌شود؛ آزمایشی است و با کلیک دوم برداشته می‌شود.
- دوربین استودیو: درگ = چرخش، wheel = زوم، `setViewOffset` برای اینکه سرباز کنار پنل دیده شود؛ دکمهٔ ▾ پنل را جمع می‌کند.

## نسخهٔ v3.9 — استودیوی پوز مستقل + کشیدن مفصل‌ها
- **بدون هیچ دکمه/کلیدی داخل بازی**: `#pose-open` و کلید `P` حذف شدند. ورود فقط از محیط جدا: `pose.html` (ریدایرکت به `index.html?mode=pose`) یا خود `?mode=pose` → `body.pose-only` (منو پنهان) + `lbPoseToggle(true)`.
- **کشیدن و رها کردن**: `lbPoseBuildHandles()` ده توپ نارنجی روی مفاصل می‌سازد (`hipL/R`, `kneeL/R`, `shoulderL/R`, `elbowL/R`, `chest`, `headPitch`). `lbPoseSyncHandles()` هر فریم با `getWorldPosition` جای‌گذاری می‌کند؛ `lbPosePick(e)` با `Raycaster` می‌گیرد.
- درگ عمودی = خم/راست شدن (`0.55°/px` با `sign` مخصوص هر مفصل)، سر علاوه بر pitch با درگ افقی `headYaw` می‌گیرد؛ درگ روی فضای خالی = چرخش دوربین.
- اسلایدرها به‌عنوان تنظیم دقیق باقی مانده‌اند و با درگ هم‌زمان آپدیت می‌شوند (`lbPoseSyncUI`).

## نسخهٔ v3.10 — استودیوی پوز مستقل و سبک (`studio.html`)
- `studio.html` یک صفحهٔ کامل مستقل است: فقط `three.module.js` را ایمپورت می‌کند، رگ سرباز را داخل خودش دارد (`createSoldier`) و به کد بازی وابسته نیست (سریع روی موبایل).
- `pose.html` حالا به `studio.html` ریدایرکت می‌کند. دکمه/کلیدی در بازی نیست.
- انتخاب مفصل در **فضای صفحه**: `pick(e)` نزدیک‌ترین هندل را در شعاع ۲۸px (ماوس) و ۴۶px (لمس) می‌گیرد — برای انگشت خیلی مطمئن‌تر از Raycast.
- روی صفحه‌های باریک (`innerWidth < 700`) پنل **جمع‌شده** باز می‌شود تا کل سرباز و توپ‌های مفصل دیده شوند؛ ▴ برای باز کردن اسلایدرها.
- پینچ دو‌انگشتی برای زوم، درگ روی فضای خالی برای چرخش دوربین، `touch-action: none` روی canvas.
- overlay خطا (`#err`) بالای صفحه: هر خطای JS با متن فارسی نمایش داده می‌شود (برای دیباگ روی گوشی).

## v3.11 — دو دستی گرفتن سلاح با دست پنج‌انگشتی + پوز زانو زدن
- `createHand(skin)` در `studio.html` و `index.html`: کف دست + ۴ انگشت سه‌بندی + شست روی کمانی به شعاع 0.047 دور لوله (بدون فرو رفتن در مش و بدون هم‌پوشانی).
- دست‌ها **فرزند سلاح** هستند (`handL`, `handR` روی `rifle`)، پس هرگز از سلاح جدا نمی‌شوند و با هم برخورد نمی‌کنند.
- `rifle.position = (-0.3, -0.2, 0.12)` و `u.rifle.rotation.x = -(arms[1].rotation.x + elbows[1].rotation.x) + rifleTilt` تا لوله همیشه افقی رو به جلو بماند.
- ساعد چپ با حل تحلیلی به مچ دست چپ می‌رسد (`forearms[0].scale.y` بین 0.75 و 1.7).
- پوز زانو زدن (`LB_KNEEL` در بازی، پریست «زانو زدن» در استودیو) = hipL -87، hipR 33، kneeL 91، kneeR 69، shoulderR -55، elbowR -50، twist -22.
- `lbFootBottom` حالا مفصل زانو را هم در محاسبهٔ پایین‌ترین نقطه دارد تا زانوی روی زمین دقیقاً روی زمین بنشیند.
- هزینهٔ `lbGripRifle` برای همهٔ سربازها ≈ 0.15ms در فریم؛ سربازهای دورتر از ۵۰ متر رد می‌شوند.

## 2026-12-24 — گلولهٔ گرد پرنده + تکاور با مدل GLB در «میدان نبرد زنده»

- **گلوله‌ها (`lbSpawnTracer`)**: دیگر کشیده‌شده نیستند. هر شلیک = کرهٔ
  `SphereGeometry(0.075,8,6)` که با سرعت ۴۲-۶۲ m/s (آرام و سینمایی برای نمای تماشاگر؛
  در نمای V گلوله ۱.۹ برابر بزرگ‌تر رندر می‌شود) از دهانه تا نقطهٔ برخورد
  پرواز می‌کند + دنبالهٔ `CylinderGeometry(0.034,0.034,1,8).rotateX(π/2)` (مقطع
  دایره‌ای). آپدیت در `lbUpdate` (بلوک `b.trav += b.speed * dt`)، ریسایکل با
  `lbTracerPool`. آسیب همچنان hitscan است (بالانس دست‌نخورده).
- **تکاور (`lbPickHero`/`lbHeroSkin`/`lbHeroPose`)**: اولین واحد خودی مدل
  `Assets/Characters/Soldier_LowPoly/Soldier_LowPoly_GameReady.glb` را می‌گیرد.
  بدن پروسیجرال `visible=false` می‌شود، تفنگ بازی (`userData.rifle`) دوباره
  نمایان می‌شود، و اسکلت مدل با `SkeletonUtils.clone` + `AnimationMixer`
  (کلیپ `male soldier anims`) سوار می‌شود.
- **مهم**: three.js نام استخوان‌ها را پاک‌سازی می‌کند؛ `UA.R` → `UAR`،
  `THIGH.R` → `THIGHR`، `HAND.R` → `HANDR` (نقطه حذف می‌شود، نه `_`).
- **پوز استخوان**: ریگ مدل محورهای نامتعارف دارد؛ به‌جای چرخش محلی از
  `lbAimBone` (نشانه‌گیری +Y استخوان به سمت دلخواه در فضای والد) استفاده شد.
- **پاک‌سازی**: `lbTeardown` قبل از dispose، ریشهٔ مدل تکاور را از `s.mesh`
  جدا می‌کند تا هندسه‌های مشترک GLB از بین نروند (وگرنه ری‌استارت خراب می‌شود).
- **تست**: `index.html?mode=battle&dbg=1` + `window.__lbDebug` (fire/tracers/hero/tp).
- **کتابخانه‌ها**: `padafand/loaders/GLTFLoader.js`، `padafand/utils/SkeletonUtils.js`،
  `padafand/utils/BufferGeometryUtils.js` (three r169؛ ایمپورت `three` به
  `../three.module.js` وصله شد).

## 2026-12-24 (۲) — اصلاح جهت مدل تکاور + آزمایشگاه نمونه‌های شلیک

- **جهت مدل**: مدل `Soldier_LowPoly` رو به **-Z** است ولی واحدهای بازی رو به **+Z**
  حساب می‌شوند؛ در `lbHeroSkin` باید `root.rotation.y = Math.PI` بخورد و در
  `lbHeroPose` جهت نشانه‌گیری استخوان‌ها قرینه شود (`z = -0.95` نه `+0.95`).
  قبل از این اصلاح، تکاور پشتش به میدان و رویش به دوربین بود.
- **تفنگ**: تفنگ خود مدل (`Assault_Rifle`) با `hand.add(...)` به `HANDR` می‌چسبد و
  هر فریم با `lbAimObject(obj, axis, dir)` هم‌راستا می‌شود؛ محور تفنگ در این مدل
  **+Z** است (`_heroRifleAxis = (0,0,1)`). تفنگ پروسیجرال بازی پنهان می‌شود.
- **آزمایشگاه شلیک**: `padafand/shootlab.html` — چهار نمونهٔ «بیرون‌زدن از سنگر و
  شلیک» (A جهش کوتاه، B تکاور خط‌شکن، C یورش تا خط میانی، D شلیک در حرکت) که
  هم‌زمان اجرا می‌شوند؛ پنل بالا برای انتخاب، زوم روی هر نمونه، نمای بالا.
  از منوی تنظیمات میدان هم لینک دارد.

## 2026-12-24 (۳) — «جهش کوتاه»: بیرون‌زدن بین دو خط + چهار حالت شلیک

- **مکانیک** (در `lbSoldierStep`): بعد از هر رگبار پشت سنگر (state `duck`)، با احتمال
  `0.16 + courage*0.36` و با خنک‌شدن `9–16` ثانیه، سرباز به state `move` با
  `outPos = lbStepOutPos(s)` می‌رود؛ بعد `outfire` و سپس برگشت به سنگر.
- **قید مهم**: `lbStepOutPos` فاصله ۳ تا ۶.۵ متر از سنگر می‌دهد و با
  `zLimit = LB_CENTER_Z ± 6` کلمپ می‌کند؛ هیچ سربازی از وسط میدان جلوتر نمی‌رود.
- **حالت‌های شلیک** (`LB_FIRE_MODES` + `lbPickFireMode`): `burst` رگبار ایستاده،
  `aimed` تک‌تیر هدفمند (دقت ×۱.۳، فاصله تیر ۰.۵۵–۰.۸۵)، `kneel` زانو زده
  (ژست ۰.۵۵)، `prone` خیز (۰.۸۴). ضریب دقت فقط هنگام همان شلیک اعمال و برگردانده می‌شود.
- **نکتهٔ باگ**: در `lbShoot` وقتی هدف پنهان است state به `hide` می‌رفت ولی `outT`
  پاک نمی‌شد → سرباز بی‌آنکه بیرون رفته باشد `outfire` می‌شد. حالا `s.outT = 0` می‌شود.
- **تست**: قلاب‌های `?dbg=1`: `forceOut()`, `modes()`, `outCount()`, `dump()`, `tick(n)`
  (جلو بردن AI بدون رندر — برای محیط‌های کند لازم است). نتیجه: ۷–۱۵ سرباز هم‌زمان
  بیرون، هیچ‌کدام از وسط میدان نگذشتند، بعد از رگبار همه به سنگر برگشتند.

## 2026-12-24 (۴) — آزمایشگاه شلیک: دو ردیف انتخاب (حالت شلیک + حالت گلوله)

- `padafand/shootlab.html` بازنویسی شد: ردیف اول چهار **حالت شلیک** (رگبار ایستاده،
  تک‌تیر هدفمند، زانو زده، خیز) که هر کدام روی یک سرباز در صحنه اجرا می‌شود و
  کلیک روی کارت = زوم دوربین. ردیف دوم چهار **حالت گلوله**: `round` (پیش‌فرض بازی)،
  `glow` (سر ۲.۱ برابر)، `streak` (دنبالهٔ ۳.۲ متری)، `fast` (۱۲۰ m/s).
- حالت گلوله روی همهٔ سربازها اعمال می‌شود (سرعت/اندازه/طول دنباله در `spawnBullet`).
- قلاب تست: `__lab.sim(n)` گام شبیه‌سازی بدون انتظار (برای محیط‌های کند لازم است)،
  `states()`, `shots()`, `live()`, `pick(i)`, `bullet(i)`, `top()`.

## 2026-12-24 (۵) — رویداد نادر: بی‌سیم مهمات، خیمه، داوطلب انتحاری (v3.16)

- **ماشین رویداد** `lbAmmo` + `lbAmmoStep(dt)` (صدا زده می‌شود در `lbAiStep`):
  `idle → radio → refusal → rally → charge → idle`.
- **شرط شروع** (کم پیش بیاید): حداقل ۵۵ ثانیه از شروع نبرد، حداقل ۳ سرباز آن طرف با
  `mag<=0 && reserve<=0`، و هر ۳ ثانیه ۵۰٪ شانس. بعد از یک بار، `cool = 1e9` (یک بار در نبرد).
- **مرحله‌ها**: بی‌سیم درخواست هلیکوپتر → `lbSpawnHeli` هلیکوپتری از وسط میدان رد
  می‌شود (y≈۱۶) ولی چیزی نمی‌ریزد + جواب سر بالا → `lbBuildTent` خیمهٔ A-فریم پشت خط
  (کنار، x≈±۱۵، z=lineZ±۱۲) و ۷ سرباز در حالت `rally` دورش جمع می‌شوند → یک داوطلب
  (`state="charge"`، جلیقهٔ قرمز روی `s.mesh`، hp+۳۰) به سمت خط دشمن می‌دود →
  `lbDetonate` (شعله/خاک + آسیب شعاعی ۸.۵ متر، دوستان ۴۵٪).
- **نکته**: اگر داوطلب در راه بیفتد، همان‌جا می‌ترکد (کلید مرگ).
- **دیالوگ‌ها**: `ammoAsk`, `ammoNo`, `tentRally`, `volunteer` در `LB_LINES` + `showToast` هر مرحله.
- **قلاب تست**: `__lbDebug.forceAmmo('ally')` و `__lbDebug.ammo()` (stage/tent/heli/bomber/bz/rally/dead).

## 2026-12-24 (۶) — رفع «تیر حرام‌کردن» سربازها (v3.17)

- **اندازه‌گیری اولیه** (با `__lbDebug.shotStats()`): ۳۱۴ تیر، فقط ۳۷٪ به بدن می‌خورد،
  ۶۳٪ به سنگر/زمین؛ تیر به سنگر خودی: ۰ (پس مشکل «خودزنی» نبود).
- **دو ریشه**: (۱) بدون چک خط دید شلیک می‌کردند حتی وقتی هدف پشت سنگر بود؛
  (۲) پراکندگی `sigma` (۰.۰۰۴۲) برای هدف ۰.۵ متری در ۴۰ متر زیاد بود.
- **اصلاح‌ها**:
  - `lbHasLOS(from, aim)` با `lbRayEnd`؛ در `lbShoot` قبل از `s.mag--` چک می‌شود؛
    اگر دید نبود فشنگ خرج نمی‌شود و سرباز به `hide` می‌رود (یا اگر وسط میدان است،
    با `move` به سنگر برمی‌گردد). ۱۲٪ آتش سرکوب و حالت `suppress>0.9` استثناست.
  - `lbMuzzle`: دهانه بالای جان‌پناه خودی (`max(1.35, cover.height+0.14)`) و
    جلوتر از لبهٔ سنگر (`thickness/2 + 0.32`).
  - `sigma`: ۰.۰۰۴۲ → ۰.۰۰۲۶ با سقف ۰.۰۱۲ و افت فاصله ملایم‌تر (`1 + d/220`).
- **نتیجه**: نرخ اصابت ۳۷٪ → **۶۵٪**، تعداد تیر ۳۱۴ → ۲۵۵، ۴۵ مورد «نگه‌داشتن تیر».

## 2026-12-24 (۷) — موتور خط دید از گیت‌هاب: three-mesh-bvh (v3.18)

- **کتابخانه**: `padafand/lib/three-mesh-bvh.module.js` (v0.8.3، پروژهٔ
  https://github.com/gkjohnson/three-mesh-bvh ، مجوز MIT — فایل LICENSE کنارش).
- **import map** در `index.html`: `{ "imports": { "three": "./three.module.js" } }`
  تا ایمپورت `three` داخل کتابخانه به همان `three.module.js` خودمان وصل شود.
- **`lbBVHRebuild()`**: برای هر سنگر زنده یک `BoxGeometry` (از `-0.1` تا `height`،
  هم‌اندازهٔ جعبهٔ تحلیلی) می‌سازد، با `mergeGeometries` یکی می‌کند و `new MeshBVH(...)`
  می‌زند (۷۶۸ مثلث). با `lbBVHDirty` بعد از ساخت/تخریب سنگر و در `lbTeardown` بازسازی می‌شود.
- **`lbBVHBlocked(from, aim)`**: `bvh.raycastFirst(ray, DoubleSide)` → اگر فاصلهٔ برخورد
  از هدف کمتر باشد، خط دید بسته است. `lbHasLOS` حالا **BVH را مرجع** می‌گیرد و اگر
  BVH آماده نباشد به روش تحلیلی (`lbRayEnd`) برمی‌گردد.
- **تله**: `lbBVHBlocked` مقدار «بسته» برمی‌گرداند؛ `lbHasLOS` باید `!bvh` بدهد
  (یک بار معکوس نوشتم و سربازها روی خط باز نگه‌داشتن تیر کردند!).
- **تأیید**: `__lbDebug.bvh()` → `{ready:true, tris:768, checks:98, blocked:7, disagree:0}`؛
  `disagree` = تعداد تناقض BVH با روش تحلیلی = **۰**.

## 2026-12-24 (۸) — پایان «زانو-بلند‌شدن» تکراری سربازها (v3.19)

- **علامت**: سرباز دم سنگرش می‌نشست/بلند می‌شد پشت‌سرهم تا می‌مرد.
- **علت**: هر بار که تیر بسته می‌شد `state="hide"` با `stateT` ۰.۲۵–۰.۶ بود → `hide→peek→fire→hide`
  با چرخهٔ زیر یک ثانیه. دو مسیر این را می‌ساخت: `tgtHidden` (برگشت زودهنگام) و شاخهٔ
  «خط دید بسته» در `lbShoot`. حلقهٔ رگبار هم بعد از `lbShoot` حالت را با `duck` خراب می‌کرد.
- **حالت جدید `hold`**: نشسته و آرام ۱.۸–۳.۲ ثانیه (بعد از دو تیر بسته: هدف عوض + ۲.۶–۴.۴ ثانیه).
  `s.idleT` صبر را می‌شمارد؛ `lbShouldPeek(s)` فقط اگر بخشی از بدن هدف دیده شود (یا ۶ ثانیه
  کسی پیدا نشود) اجازهٔ بلندشدن می‌دهد.
- **نشانه‌روی هوشمند**: در `lbShoot` سه ارتفاع آزمایش می‌شود (سر ۱.۶۲ / سینه ۱.۴ / کمر ۱.۰۸ × خمیدگی)
  و به اولین بخش دیده‌شده شلیک می‌شود؛ اگر هیچ‌کدام دیده نشد → hold (فشنگ خرج نمی‌شود).
- **گارد رگبار**: `if (s.state !== "fire") break;` بعد از `lbShoot` تا `duck` حالت hold را خراب نکند.
- **نتیجه (۸۰ ثانیه، ۲۴ سرباز)**: ۳۶۸ تیر، ۲۱۱ اصابت (۵۷٪)، ۵۷۷ مورد نگه‌داشتن تیر،
  چرخهٔ نشستن ۲–۴ ثانیه (نه ۰.۳ ثانیه). `bvh disagree` ≈ ۰.۵٪.

## 2026-12-24 (۹) — موتور فیزیک Rapier برای گلولهٔ AI (v3.20)

- **کتابخانه**: `padafand/lib/rapier3d-compat.js` v0.14.0 (پروژهٔ https://github.com/dimforge/rapier.js ،
  Apache-2.0 — `rapier3d.LICENSE`). WASM داخل خودِ فایل است، پس import map لازم ندارد.
- **`lbPhysInit()`** در ورود به نبرد (`battleMode = true`): `RAPIER.init()` و ساخت
  `World({y:-9.81})` با `timestep = 1/60`. اگر خطا داد → `lbPhysFailed` و برگشت خودکار به hitscan.
- **`lbPhysBuildCovers()`**: برای هر سنگر زنده یک `RigidBodyDesc.fixed()` + `ColliderDesc.cuboid`
  (هم‌اندازهٔ جعبهٔ BVH). بعد از هر بازسازی BVH هم صدا زده می‌شود.
- **`lbPhysSyncUnits()`**: هر سرباز زنده یک کپسول `kinematicPositionBased` (ارتفاع کپسول با
  خمیده/ایستاده عوض می‌شود) + یک کپسول برای بازیکن؛ هر فریم با `setNextKinematicTranslation`.
- **`lbPhysFire()`**: گلولهٔ دینامیک `ball(0.07)`، سرعت `W.speed || 620`، `gravityScale 0.5`،
  `setCcdEnabled(true)`؛ `COLLISION_EVENTS` روی همهٔ کالی��رها.
- **`lbPhysStep(dt)`** در `lbAiStep`: گام ثابت ۱/۶۰ (حداکثر ۴ گام در فریم) + `drainCollisionEvents`:
  گلوله-سرباز (آسیب بر اساس ارتفاع برخورد: سر/تنه/پا)، گلوله-بازیکن (`damagePlayer`)،
  گلوله-سنگر (`lbImpact` + `lbDamageCover` + سرکوب هدف اگر نزدیک بود). گلوله بعد از ۲.۲ ثانیه پاک می‌شود.
- **نکتهٔ مهم**: در `lbShoot` اگر `lbPhys` آماده باشد، به‌جای `lbResolveShot` فقط `lbPhysFire` می‌شود
  و `return` — یعنی آسیب در لحظهٔ برخورد فیزیکی اعمال می‌شود، نه لحظهٔ شلیک.
- **تأیید**: `__lbDebug.phys()` → `{ready:true, bodies:89, colliders:89}`؛ ۲۶۱ تیر / ۱۵۳ اصابت (۵۹٪)؛
  FPS در هدلس SwiftShader همان ۴ (قبل از rapier هم ۴ بود → افت ندارد).

## 2026-12-24 (۱۰) — ریشهٔ واقعی «بالا-پایین شدن روی زانو» (v3.21)

- **اشتباه قبلی**: در `hold` یک چک زودهنگام (`holdChk = 0.35`) گذاشته بودم که بعد از ۰.۳۵ ثانیه
  اگر هدف دیده می‌شد فوراً `peek` می‌کرد → چرخهٔ `peek→fire→hold(0.35)→peek` ≈ ۰.۹ ثانیه.
- **اصلاح**: `hold` فقط وقتی اجازهٔ بلندشدن دارد که `idleT > 1.4` (حداقل ۱.۴ ثانیه نشسته) و
  کف تایمر `hide` از ۰.۱۲ به **۰.۵۵** رفت. `idleT` در `hide` هم شمرده می‌شود.
- **ابزار تشخیص**: `__lbDebug.trace(sec)` — تایم‌لاین تغییر حالت یک سرباز را برمی‌گرداند
  (`peek↓@5.1 peek↑@5.3 fire↑@5.4 duck↓@6.2 hide↓@6.3 hold↓@8.2 ...`). همیشه اول با این نگاه کن.
- **نتیجه**: تغییر حالت ۵۳ → **۲۲–۳۴ در هر ۱۰ ثانیه**؛ چرخهٔ بالا/پایین ~۰.۹s → **~۳ ثانیه**؛
  ۲۶۰ تیر / ۲۰۷ اصابت (۸۰٪).

## 2026-12-24 (۱۱) — زمین ۵ کیلومتر مربع + بافت نویز + بمباران جنگنده (v3.22)

- **زمین**: `ARENA = 2236` → ۲۲۳۶² ≈ **۵٬۰۰۰٬۰۰۰ متر مربع** (قبلاً ۴۰۰ → ۰.۱۶ km²).
  `PLAY_HALF = 1108`، دیوارها روی ±1118، دوربین `far = 4200`.
- **سایه**: با زمین ۵ کیلومتری، `sun.shadow.camera` از ±(ARENA_HALF+30) به **±95** آمد و
  در `animate` هر فریم دنبال بازیکن می‌رود (`sun.position/target`) — وگرنه سایه‌ها محو می‌شدند.
- **بافت نویز**: `createNoiseTexture(size, dark, light, repeatTiles, grain)` با value-noise
  ۵ اکتاو + دانه. `createGroundTexture` (سبز) و `createSandTexture` (شنی) حالا هر دو نویزی‌اند؛
  `repeat ≈ ARENA/30` و `ARENA/34` (کاشی ~۳۰ متر) تا تکرار کاشی دیده نشود.
- **جنگندهٔ بمب‌افکن در نبرد** (`lbSpawnBomber/lbJetPass/lbDropBomb/lbBombBurst`):
  - هر ۳۸–۷۰ ثانیه (اولین بار ۲۲–۴۰)، حداکثر ۲ جنگنده، ارتفاع ۸۰–۱۰۶ متر، سرعت ۹۲–۱۲۲.
  - z نزدیک یکی از دو خط (`lbLineZOf`) با ±۱۶ متر؛ ۶۲٪ روی خط دشمن.
  - **بالستیک مهم**: بمب سرعت افقی جنگنده را دارد (`vel.x = 28`)، پس باید
    `lead = 28·√(2(y−1)/9.81) ≈ ۱۱۳ متر` قبل از هدف رها شود؛ پنجرهٔ رهاسازی
    `dropFrom/dropTo` همین را حساب می‌کند و `dropCd = 0.18–0.34` بمب‌ها را نزدیک هم می‌ریزد.
  - انفجار: `spawnExplosion` + ذرات + `lbImpact` + آسیب ۷۰ با شعاع ۱۳ متر + سرکوب + آسیب بازیکن.
- **ابزار تست**: `__lbDebug.jets()` (live/bombs/cd/drops/bursts/dmg)، `__lbDebug.jetNow()`،
  `__lbDebug.jetStep(sec)` (شبیه‌سازی بدون نیاز به فریم واقعی).

## 2026-12-24 (۱۲) — اندازهٔ زمین به تفکیک حالت (v3.23)

- **حالت اول (`?mode=air`) = ۵٬۰۰۰ متر مربع**: `ARENA = √5000 = 70.71` (۷۰.۷۱ × ۷۰.۷۱).
- **حالت دوم/سوم (`tank`/`battle`) = ۵ کیلومتر مربع**: `ARENA = 2236`.
- تشخیص در بالای فایل: `URL_MODE0 = URLSearchParams.get("mode") || "air"` و `BIG_ARENA = URL_MODE0 !== "air"`.
  چون زمین و «اتاق» در استارتاپ ساخته می‌شوند، `startMode()` اگر کلاس زمین عوض شود
  صفحه را با `?mode=...` دوباره بارگذاری می‌کند (بدون بازسازی دستی هندسه).
- **زمین کوچک**: دیوارهای **عمودی و ۱۶ متری** (`WALL_INSET = 0`، `CEILING_Y = 16`)،
  بدون سقف/خرپا/چراغ (همه داخل `if (BIG_ARENA)`)، آسمان روشن (`openSky` در `applyTheme`).
- **جمع‌وجور کردن محتوای حالت اول**: `BERM_Z = -min(52, ARENA_HALF*0.8)` (=−۲۸.۳)،
  `assaultZ = -min(90, ARENA_HALF*0.9)`، شعاع اسپاون تانک `min(165, ARENA_HALF*0.78)`،
  شعاع چرخش تاکسی `ARENA_HALF*(0.38 + i*0.16)`.
- **بافت نویز**: `repeat = max(8, ARENA/30)` تا در زمین ۷۰ متری هم کاشی‌ها معقول بمانند.
- **تأیید**: `__lbDebug.arena()` → air `{size:70.71, area:5000, bermZ:-28.3}`،
  tank/battle `{size:2236, area:4999696}` — هر سه بدون خطا.

## 2026-12-24 (۱۳) — جنگنده‌ها واقعاً حمله می‌کنند (v3.24)

- **چرخهٔ حمله در `jets` (حالت اول)**: `patrol → dive → climb` در `j.atk = {st, t, bombs, strafe, bombCd, goal}`.
  - `patrol` (۴–۱۰ ثانیه): گشت دور `patrolR`، ارتفاع ۱۵۰±۴۵.
  - `dive` (تا ۱۲ ثانیه): چرخش به سمت هدف (۵۰٪ پایگاه، وگرنه نزدیک‌ترین هدف)، شیرجه تا ~۶۴ متر،
    `strafe=1` زیر ۱۷۵ متر → **رگبار** با `fireCd = 0.07–0.13` (قبلاً ۰.۵۵–۴.۲!).
  - بمب: زیر ۷۲ متر با `bombCd 0.42` → `dropAirBomb` (۲–۴ بمب روی پایگاه، ۰–۱ روی هدف زمینی).
  - `climb` (۵.۵ ثانیه): اوج تا ۲۱۵ متر و برگشت به گشت.
- **بمب هواگرد**: `airBombs` + `updateAirBombs(dt)` — سقوط با گرانش، انفجار + دندانه + آسیب
  پایگاه (۱۶)، واحدهای پدافند (۶۰)، سربازها (۶۰) و بازیکن در شعاع ۱۲ متر.
- **موشک سنگین** زودتر: `heavyCd` ۱۶–۲۶ → **۸–۱۵**.
- **جنگندهٔ اولیه** ۳ → ۴.
- **مهم**: در زمین کوچک، جعبهٔ پرواز جنگنده `lim/wall` از `innerHalfAt()` (که با دیوارهای ۱۶ متری
  منفی می‌شد) به **۲۰۰/۲۶۰ متر** و سقف پرواز ۴۲۰ تغییر کرد؛ وگرنه جنگنده‌ها در مرکز قفل می‌شدند.
- **تأیید**: `__lbDebug.jetsAtk()` حالت‌ها را نشان می‌دهد؛ تست: `dive,climb,patrol` دیده شد،
  تا ۶ بمب هم‌زمان در هوا، بدون خطا.

## 2026-12-24 (۱۴) — جنگندهٔ حالت سوم هم حمله می‌کند (v3.25)

- `lbSpawnBomber` بازنویسی شد: جنگنده حالا `pos/vel/atk` دارد (به‌جای پرواز خطی `x += speed`).
- **چرخهٔ حمله در `lbJetPass`**: `approach → dive → climb → (پاس دوم) approach → dive → leave`.
  - `approach`: از ۳۳۰ متری به سمت مرکز میدان (سرعت ۹۲–۱۱۸).
  - `dive`: تا ۱۵ ثانیه، شیرجه تا ~۴۲ متر روی هدف (`lbJetTarget`: نزدیک‌ترین سرباز طرف مقابل).
  - **رگبار**: `lbJetStrafe` هر ۰.۰۸–۰.۱۴ ثانیه → `lbSpawnTracer` + `lbImpact` + آسیب ۲۲–۳۴ به واحدهای داخل ۳.۶ متر.
  - **بمب**: زیر ۷۲ متر، `bombCd 0.4`، ۳–۴ بمب در پاس اول و ۲–۳ در پاس دوم.
  - `climb`: اوج تا ۱۵۰ متر؛ بعد از دو پاس `leave` و حذف در |x|>۳۸۰ یا `t>130`.
- `j.x/j.y/j.z` هر فریم با `j.pos` سینک می‌شود تا `lbDropBomb` (که از x/y/z می‌خواند) بشکند.
- آمار: `lbJetStats.strafes` اضافه شد (`__lbDebug.jets()`).
- **تأیید**: ۶۰ ثانیه شبیه‌سازی → ۵۵ رگبار، ۸ بمب، ۸ انفجار، دو پاس، خروج و اسپاون بعدی؛ بدون خطا.

## 2026-12-24 (۱۵) — حالت اول: اتاق ۳٬۰۰۰ متری با سقف ۵۰۰ متری (v3.26)

- `SMALL_SIZE = √3000 = 54.77` → **۳٬۰۰۰ m²** (قابل تغییر با `?arena=200`).
- **دیوار بلند با شیب ملایم**: `CEILING_Y = 500` برای هر دو حالت، `WALL_INSET = 12` در حالت اول
  (نیم‌عرض بالا = 27.4−12 = 15.4 متر) → اتاق باریک و بلند.
- **سقف** حالا برای هر دو حالت ساخته می‌شود؛ خرپا/چراغ‌های ۹تایی فقط زمین بزرگ.
  حالت اول یک پنل نور ۳۴×۳۴ در ارتفاع ۳۶ متر دارد.
- **دیوار/سقف روشن‌تر** در حالت اول (`0x7d8e9b` + emissive) وگرنه اتاق کاملاً سیاه دیده می‌شد.
- **جنگنده‌ها داخل شفت**: `lim/wall` از `innerHalfAt(y)` (منهای ۹/۴ متر) و سقف پرواز ۲۵۰ متر،
  `patrolR = innerHalfAt(160)−15`؛ اسپاون هم داخل دیوار.
- **جمع‌وجور کردن محتوا**: `BERM_X = min(34, ARENA_HALF*0.9)` (قبلاً تا ±۳۴ می‌رفت و از دیوار می‌زد بیرون)،
  تانک `ARENA_HALF*0.62`، تاکسی `ARENA_HALF*0.7`، سنگرها `±ARENA_HALF*0.85`.
- `TERRAIN_SCALE = 0.4` در حالت اول (تپه‌ها تا ~۱۵ متر).
- **تأیید**: `arena()` → `{size:54.77, area:3000}`، سه جنگنده در `patrol` داخل اتاق، بدون خطا.

## 2026-12-24 (۱۶) — بازگرداندن جهان حالت اول به ۴۰۰ متر (v3.27)

- کاربر گفت جهان حالت اول خیلی کوچک شده و «مثل گذشته» نیست → **همهٔ کوچک‌سازی‌ها برگشت**:
  - `ARENA` حالت اول = **۴۰۰** (۱۶۰٬۰۰۰ m²)، `PLAY_HALF = ARENA_HALF - 10` (=۱۹۰)
  - `WALL_INSET = 60`، `CEILING_Y = 500`، `TERRAIN_SCALE = 1`
  - متریال دیوار/سقف دقیقاً رنگ قبلی (`0x3a444e` / `0x1c242b`، بدون emissive)
  - خرپا/ریب/۹ چراغ سقفی برای هر دو حالت برگشت
  - `BERM_Z = -52`، `BERM_X = 34`، تانک ۱۶۵، تاکسی ۴۵/۶۷/۸۹، سنگرها `[-26, 2, 24]`
  - جعبهٔ پرواز جنگنده: `innerHalfAt(y) - 30/12`، سقف `CEILING_Y - 40`، `patrolR 100–160`
- **چیزهای جدید حفظ شد**: چرخهٔ حملهٔ جنگنده‌ها (شیرجه/رگبار/بمب)، بافت نویز، بمب‌های هواگرد.
- `?arena=NNN` باقی مانده تا بدون تغییر کد بشود اندازه را عوض کرد (پیش‌فرض ۴۰۰).
- **درس**: کاربر «۵ هزار متر مربع» را به‌عنوان *مساحت کل جهان* می‌خواست، نه زمین بازی کوچک؛
  برای تغییر اندازه همیشه اول یک اسکرین‌شات مقیاس‌دار نشان بده.
- **وضعیت تست**: `/tmp/tst` پاک شد؛ محیط تست جدید: `/workspace/t` (npm i puppeteer-core) و
  سرور `python3 -m http.server 12000` از `/workspace/web`.

## 2026-12-24 (۱۷) — ادیتور: موشک‌انداز در سنگر + سامانهٔ ضدِ موشک بالستیک + تانک دشمن همه‌چیز را می‌زند (v3.28)

### ۱) `launcherb` — «🚀 موشک‌انداز در سنگر»
`addLauncherBunker(x,z)` = `addBunker()` (حلقهٔ ۲۲ کیسه، r=4.3، hp=26) + `addUnit("launcher")`.
`addBunker` حالا آبجکت سنگر را `return` می‌کند.

### ۲) `abm` — «🛡️ ضدِ موشک بالستیک (ممنوعه)»
- `abmSites[]` مستقل از `units[]` (تا منطق ضدهوایی خراب نشود): `{mesh,pos,hp:34,cd,range:560,fired}`.
- `createABMMesh()`: کامیون + دو پرتابگر عمودی + رادار چرخان + نوار جان.
- `updateABM(dt)` در حلقهٔ اصلی بعد از `heavyMissiles`: نزدیک‌ترین موشک ممنوعه در ۵۶۰ متر →
  `spawnInterceptor` (سرعت ۲۶۵، هومینگ با lerp) → فاصله < ۷.۵ → `interceptHeavy()`.
- `interceptHeavy` موشک را از آرایه و صحنه پاک می‌کند + انفجار + توست «🛡️ موشک ممنوعه رهگیری شد».
- `cd = 3.5–5.5s` بین شلیک‌ها؛ `hurtABM()` برای انهدام توسط تانک/گلوله.

### ۳) تانک دشمن همهٔ تجهیزات خودی را می‌زند
در حلقهٔ هدف‌گیری تانک (`if (!fireTgt && t.iraqi)`): اول `units` (۲۳۰m، `fireKind="u"`)،
`abmSites` (۲۴۰m، `"a"`)، `bunkers` (۲۱۰m، `"bk"`) — بعد سرباز/پایگاه/بازیکن.
`maxRange` برای این سه = ۲۳۰ و `shellType="he"`.
در برخورد گلوله: `hurtUnit`/`hurtABM`/کاهش `bk.hp`؛ ترکش انفجار هم به units/abmSites/taxis آسیب می‌زند.
`taxis` با گلولهٔ نزدیک نابود می‌شوند (hp=3).

### تست
`__lbEd` قلاب جدید: `place(kind,x,z)`, `units()`, `bunkers()`, `sites()`, `heavy(x,z)`, `heavyCount()`, `etanks()`, `taxis()`.
- `place('launcherb')` → launcher + bunker ✓، `place('abm')` → site ✓
- `heavy(-4,40)` → بعد از ~۱۴ ثانیه `heavyCount=0`, `fired=1` (رهگیری شد) ✓، توست رهگیری در اسکرین‌شات
- تانک دشمن: رادار خودی منهدم شد (`units` از ۵ به ۴)، `launcher.hp 6→4` ✓
- **نکتهٔ محیط**: در هدلس swiftshader شبیه‌سازی ~۰.۲۵× زمان واقعی است؛ برای تست‌های زمان‌محور ۴ برابر صبر کن.

## 2026-12-24 (۱۸) — پایگاه ضدِ موشک: سنگر سیمانی + برجک + سیم خاردار (v3.29)

دکمهٔ `ed-abm` حالا `addABMBase(x,z)` را صدا می‌زند (قبلاً فقط کامیون).
`buildABMBase(g)` روی گروه پایگاه می‌سازد:
- پد بتنی r=11، دیوار سیمانی U شکل (r=9.2، h=2.9، دهانهٔ ۲۱° سمت +z با `CylinderGeometry(thetaStart,thetaLength)`)
- ۶ تیر سقف بتنی روی سنگر
- برجک نگهبانی ۹.۳ متری در (-13,-9): ۴ پایه + مهاربند، سکوی ۳.۹m، نرده، سقف هرمی، لامپ، مسلسل
- **سیم خاردار**: `razorCoilGeo()` یک `TubeGeometry` مارپیچ ۱۵ دور/۵.۲ متر (کش می‌شود) و دو رینگ r=16.5 و 18.7 + ۲۶ تیرک
- انبار مهمات ۵.۲×۳.۶ + جعبه‌ها + پرچم + کیسه‌های شنی ۴ گوشه
- سامانه قوی‌تر: `hp 120`، `range 700`، `reload 1.3`، `salvo` (دو رهگیر با فاصلهٔ ۰.۲۸ ثانیه)، شعاع انفجار رهگیر ۹ متر، سرعت ۳۰۰

**تست**: `place('abmbase',0,120)` → `hp:120`؛ `heavy()` → ۲ رهگیر شلیک شد و موشک در ۸ ثانیه نابود شد؛ صفر خطا؛ اسکرین‌شات‌ها `b1.png`/`b2.png`.

## 2026-12-24 (۱۹) — ضدِ موشک چهارلول + سازه‌های توپُر (v3.30)

- **چهارلول**: `createABMMesh` چهار لوله در ۲×۲ (`ox ±0.62`, `oz 0.42/1.62`). `site.tubes = 4`.
- **سالو ۴تایی با صف**: `site.queue = [{t, m}]`؛ هر ۰.۱۶ ثانیه یک رهگیر. `reload 0.7`، `range 760`،
  `cd 0.5`؛ رهگیر ۳۸۰ m/s با پیش‌بینی نقطهٔ برخورد (`pos + vel*tti*0.92`) و هومینگ `lerp dt*7.5`؛
  شعاع انفجار ۹ متر. رهگیر سرعت اولیه ۲۲۰.
- **برخورد واقعی (`solids`)**: `solidBlocked(x,z,rad)` + `addSolid`. `addABMBase` ۳۷ دیسک برخورد ثبت می‌کند:
  ۲۴ قطعهٔ دیوار (r=0.85، با دهانهٔ ورودی سمت +z)، ۴ پای برجک (0.5)، ۲ تکه انبار (2.1)، ۵ جعبه (0.72)،
  ۴ گوشهٔ کیسه‌شنی (1.05)، تیرک پرچم (0.3).
- حرکت بازیکن در **حالت اول** حالا با برخورد است (قبلاً `playerPos.x = nx` بدون هیچ چک):
  محور به محور تست می‌شود تا بازیکن روی دیوار بلغزد.
- `removeAt` و `clearWorldForLoad` گروه پایگاه و برخوردهایش را هم پاک می‌کنند.
- **تست**: `blocked(±9.2,120)=true`، `blocked(0,129.2)=false` (دهانه)؛ پیاده‌روی از شرق روی x=10.57 متوقف شد؛
  سالو ۴ رهگیر شلیک شد و موشک در ۵ ثانیه رهگیری شد؛ صفر خطا.

## 2026-12-24 (۲۰) — حالت اول «بازی» شد: مأموریت، بودجه، بی‌سیم و نیرو کمکی (v3.31)

### انتخاب حالت در بازی
دکمهٔ `🎯 مأموریت` در HUD چرخه می‌زند: آزاد → موج ۱ → ۲ → ۳ → ۴ → ۵ → بقا (بی‌پایان).
`setMission(id)` میدان را پاک می‌کند، بودجه می‌دهد و ۴۵ ثانیه آماده‌سازی می‌گذارد (`▶️ شروع موج` = رد کردن).

### موج‌ها و اقتصاد
`waveSpec(n)` = جنگنده (۲+⌊n/2⌋ تا ۶) + از موج ۲ پهپاد انتحاری + از ۳ بمب‌افکن + از ۴ SEAD و یورش زمینی + هر ۳ موج یک موشک ممنوعه.
`UNIT_COST` (aa 280، quad 220، launcher 420، point 650، radar 240، bunker 150، launcherb 620، abm 950، light 120) — `missionSpend(tool)` در مسیر استقرار ادیتور.
هر انهدام ۱۳۰ بودجه (`updateMission` با دیفِ `kills+groundKills`).
پایان موج → ۳۰ ثانیه تعمیر؛ موج آخر → `missionReport` (برد/باخت با آمار). باخت = `baseObj.dead`.

### زنجیرهٔ واقع‌گرایانهٔ بی‌سیم (خواستهٔ کاربر)
`dispatchRunner(site)` یک سرباز از پایگاه ضدِ موشک بیرون می‌آورد (`liaisons[]`)؛ پیاده تا `baseObj.pos` می‌رود (۳.۶ m/s، `soldierWalkAnim`)،
وقتی < ۸ متر رسید ۴.۵ ثانیه «بی‌سیم می‌زند»، بعد `radioRequest()`:
- ۵۸٪ تأیید → `mission.reliefT` ۱۰–۱۸s → `deliverRelief()`: همهٔ `u.mag=1` + ۲ سرباز کمکی
- ۲۲٪ «الان نه» → تلاش بعدی ۲۲s
- ۲۰٪ **جواب سربالا** (`RADIO_SNARK`: «مهمات نداریم، با همان داری بجنگ!» …)
محرک: هر ۴۵–۷۰ ثانیه اگر `units.some(u => u.mag < 0.45)` یا `baseObj.hp < 60٪`.

### مهمات واحدها
`u.mag` (۰..۱): موشک‌انداز ۰.۰۵۵/شلیک، نقطه‌زن ۰.۰۹، توپ/چهارلول ۰.۰۰۱۶؛ با `mag=0` شلیک قطع می‌شود تا کاروان برسد.

### انواع دشمن
`spawnJetKind("bomber")` (hp 9، کند، بمب سنگین بیشتر، مقیاس ۱.۴۵)، `"sead"` (اول رادار — `pickJetTarget` ج `j.sead`)،
`spawnKamikaze()` = پهپاد کوچک با `kamikaze:true` داخل `jets[]` و مسیر اختصاصی `updateKamikazeJet` (شیرجه به نزدیک‌ترین سازه/پایگاه، انفجار ۵۵ آسیب).

### ادیتور و نقشه
`placeTracked(fn)` + `undoTrack` (واگرد). `serializeMap/applyMapData` + `localStorage["pd_map_v1"]` (💾/📂).
`Tab` = `toggleGround()` (۲۶ → ۶.۵ m/s، دوربین ۱.۷۵m). `🚀 رهگیری دستی` = `manualIntercept()`.

### تست
`window.__lbMis`: `s()، set()، skipPrep()، killAll()، hardKill()، put()، undo()، save()، load()، liason()، liaisonState()، radio()`.
- چرخهٔ مأموریت و بودجه (1900 → 430، خرید ۶۵۰ رد شد) ✓
- واگرد: abms 1→0، units 4→3 ✓ · نقشه 5→0→5 ✓
- موج ۱: پس از حذف دشمن `over:true, report:grid` ✓ · بی‌سیم: walk→radio→«تأیید شد» ✓
- صفر خطا

## 2026-12-24 (۲۱) — حالت گزارشگر: تماشای خودکار بدون دکمه (v3.32)

- `spectate = true` به‌صورت پیش‌فرض؛ دکمهٔ `🎬 گزارشگر` روشن/خاموشش می‌کند.
- **دوربین سینمایی**: `updateSpectator(dt)` هر ۶–۱۰ ثانیه سوژه عوض می‌کند
  (موشک ممنوعه > رهگیر > پهپاد انتحاری > جنگندهٔ در حال شیرجه > جنگنده > تانک > سازه > پایگاه)،
  دوربین با `lerp` ۱.۸x دور سوژه می‌چرخد و `camYaw/camPitch` به سمتش قفل می‌شود.
  **مهم**: ارتفاع دوربین با `specY` تأمین می‌شود؛ خط `playerPos.y = ...` با شرط `spectate ? specY : ...` بازنویسی شد.
- **نوار LIVE + زیرنویس**: دو المان DOM ساختهٔ JS (`specBar`, `specCap`) با متن‌های `SPEC_LINES`.
- **بدون دکمه**: شروع خودکار مأموریت بقا ۶ ثانیه پس از لود (`specAutoDone`)، شروع خودکار موج‌ها
  (`mission.prep = min(prep, 6)`)، و پس از کارنامه `setMission` خودکار بعد ۱۲ ثانیه (`specRestartT`).
- **ساخت خودکار پدافند**: `updateAutoBuild` هر ۶–۱۱ ثانیه با اولویت abm → radar → launcher×3 → aa×4 → quad×3 → point×2 → launcherb×2،
  جای تصادفی روی حلقهٔ ۳۴–۹۶ متری پایگاه، سقف ۱۶ واحد، با `missionSpend` و `placeTracked`.
- **خبرنگار آسیب‌ناپذیر**: `damagePlayer` با `if (spectate) return;`.
- کنترل‌های بازی (`#joystick-zone`, `#fire-btn`, `#crosshair`) در حالت گزارشگر `display:none`؛
  با روشن کردن ادیتور، دوربین و ساخت خودکار **متوقف** می‌شوند تا بتوانی دستی بچینی.

## 2026-12-24 (۲۲) — بازیکن دوباره آسیب‌پذیر شد (v3.33)

- خط `if (spectate) return;` از `damagePlayer` حذف شد؛ حالا خبرنگار/بازیکن در **هر دو جبهه** آسیب می‌بیند و می‌میرد (`طبق منطق قبلی`).
- هدف‌گیری قبلی دست‌نخورده است:
  - جبههٔ پدافند (`playerSide === "def"`): تانک‌ها (`fireTgt = playerPos` آخرین اولویت) و جنگنده‌ها (`pickJetTarget` → `playerPos`).
  - جبههٔ مهاجم (`playerSide === "atk"`): توپ‌های ضدهوایی تا ۱۳۰ متر و گلولهٔ سربازها (`b.pos` نزدیک بازیکن) به بازیکن می‌خورند.
- در حالت گزارشگر اگر کشته شوی، `death-screen` می‌آید و بعد **۴ ثانیه خودکار ری‌اسپاون** می‌شوی (`specDeadT` در `updateSpectator`) تا جریان تماشا قطع نشود.
- قلاب تست: `__lbMis.hp()` و `__lbMis.hit(dmg)`.
- تست: ۱۰۰ → ۷۰ (ضربهٔ ۳۰) → ۰ و death-screen flex → ری‌اسپاون خودکار → ۱۰۰ ✓ · F2 → `side: "atk"` ✓ · صفر خطا.

## 2026-12-24 (۲۳) — پایگاه ضدِ موشک هم هدف شد (v3.34)

پاسخ به سؤال «پدافند پایگاه ضدِ موشک می‌زنن؟» + بستن دو سوراخ:

| مهاجم | قبل | بعد |
|---|---|---|
| تانک/نفربر دشمن (گلولهٔ HE، برد ۲۴۰) | ✅ ۱۲۰ → ۹۳.۷ در یک گلوله (`fireKind === "a"` → `hurtABM`) | ✅ |
| پهپاد انتحاری | ✅ `for (const a of abmSites)` در `updateKamikazeJet` | ✅ |
| جنگنده/بمب‌افکن | ❌ `pickJetTarget` فقط `units`/`taxis` را می‌دید | ✅ حالا `abmSites` هم در حلقهٔ فاصله |
| بمب سنگین (`heavyImpact`) | ❌ به `abmSites` کاری نداشت | ✅ `hurtABM(a, 60)` در شعاع ۲۶ متر |
| دیوار بتنی/برجک/انبار/سیم خاردار | ❌ فقط دکور، جان ندارند | ❌ (تغییر نکرد) |

- خودِ سایت فقط موشک بالستیک را رهگیری می‌کند و با تانک درگیر نمی‌شود (`updateABM`).
- قلاب تست: `__lbMis.jtgt()` (هدف فعلی جنگنده) و `__lbMis.hv(x,z)` (انفجار بمب سنگین).
- تست: `jtgt` = `[0,60]` روی پایگاه ✓ · `hv(0,60)` → hp ۱۲۰ → ۶۰ ✓ · صفر خطا.

## 2026-12-24 (۲۴) — سازه‌های شکستنی پایگاه ضدِ موشک + گشت‌زنی تانک‌ها (v3.35)

### الف) سازه‌های شکستنی (`structBases`, `hurtStruct`, `collapsePart`)
`buildABMBase(g)` حالا آبجکت قطعات را برمی‌گرداند (`wall, lip, beams[], tower, wireMeshes[], posts[], shed, shedRoof, crates[], pole, flag`).
`addABMBase` هر solid را با `o.part` تگ می‌کند و `site.parts` می‌سازد:

| قطعه | جان | نتیجهٔ فروریختن |
|---|---|---|
| دیوار بتنی `wall` | 200 | پنهان + ۱۸ تکه آوار + «راه باز شد» + حذف solidها (شکاف) |
| برجک `tower` | 120 | **انیمیشن افتادن** (`fallingStructs`: چرخش ۸۵° روی x/z در ۱.۷s، فرود + گردوخاک) |
| انبار مهمات `shed` | 110 | **انفجار ثانویه** + ۱۶ ذرهٔ آتش + ۴۵ آسیب به واحد/سرباز/بازیکن در شعاع ۱۳ |
| سیم خاردار `wire` | 30 | پنهان + گردوخاک |
| پرچم `flag` | 30 | پنهان (تیرک + پارچه) |

- منابع آسیب: `damageStructsNear(point, dmg, r)` از سه جا → بمب سنگین (`heavyImpact`, dmg 110/r13)، گلولهٔ تانک (`sh.dmg*2.2`, r7)، پهپاد انتحاری (85/r9).
- آوار: `spawnRubble` با `rubbleGeo` مشترک، سقف ۲۴۰ تکه؛ در `clearWorldForLoad` پاک می‌شود.
- نکته: بمب سنگین گودال ۲۶ متری می‌کند؛ برای دیدن افتادن برجک بهتر است با گلولهٔ تانک بزنی.

### ب) تانک‌ها دیگر پارک نمی‌کنند
در شاخهٔ «مسیر تمام شد» (`t.wps` مصرف شد) به‌جای `t.moving = 0` یک سیستم گشت‌زنی اضافه شد:
`t.hunt` هر ۵–۱۱ ثانیه انتخاب می‌شود: نزدیک‌ترین `units`/`abmSites`/`bunkers` و (اگر `!prefersBase`) `soldiers` تا ۱۷۰ متر، وگرنه نقطه‌ای تصادفی روی حلقهٔ ۱۶–۶۱ متری پایگاه.
تانک با سرعت ۰.۷۸× به آن می‌رود و در ۳.۲ متری می‌ایستد و دوباره هدف می‌گیرد.

- تست: تانک‌ها `aa` و `quad` را منهدم کردند ✓ · فاصله از پایگاه بعد از رسیدن ۴→۳۰ متر (حرکت مداوم) ✓ · صفر خطا.

## 2026-12-24 (۲۵) — تانک‌ها قطعاً پارک نمی‌کنند (v3.36)

سه اصلاح روی گشت‌زنی v3.35:
1. **سوئیچ نزدیک پایگاه**: `if (dist(t, base) < 16) t.wpi = t.wps.length;` — لازم نیست تا ۱.۸ متری waypoint برسد (که با دفع تانک‌ها هیچ‌وقت اتفاق نمی‌افتاد و همان «پارک روی نقطهٔ پایگاه» بود).
2. **هدف شکار باید > ۱۲ متر باشد** (`d > 12 && d < 180`) تا تانک روی هدف نایستد و مدام مانور بدهد.
3. **نقطهٔ گشت تصادفی** حداقل ۲۲ متر از تانک فاصله دارد (۶ تلاش).

تست (۳ تانک با waypoint دقیقاً روی پایگاه + ۳ واحد خودی): `move` هر ۴ ثانیه ۱۷–۲۴ متر (هیچ‌وقت صفر) و واحدها ۳ → ۰ ✓ · صفر خطا.

## 2026-12-24 (۲۶) — ریشهٔ «پارک کردن تانک‌ها» پیدا شد (v3.37)

**علت واقعی**: در حالت اول (پدافند هوایی) موج زمینی با `spawnTank()` بدون آرگومان صدا زده می‌شد و پیش‌فرض `iraqi = false` است →
یعنی هر ۳۵ ثانیه یک **تانک خودی** اسپاون می‌شد که (الف) هیچ‌کس را نمی‌زد چون `t.iraqi` منفی بود و (ب) در شاخهٔ غیرِ assault فقط تا ۴۵ متری پایگاه می‌آمد و **پارک می‌کرد**.
همین چیزی بود که کاربر می‌دید: «تانک‌ها روی نقطهٔ پایگاه توقف می‌کنند و گشت‌زنی نمی‌کنند».

اصلاح:
1. `spawnEnemyTankAt()` جای `spawnTank()` در موج زمینی → تانک دشمن واقعی با گشت‌زنی v3.36.
2. شاخهٔ تانک‌های خودی: به‌جای توقف روی یک نقطه، نقطهٔ پاسداری روی حلقهٔ ۲۸–۴۸ متری دور پایگاه (`t.hold`, هر ۹–۱۶ ثانیه) و حرکت با ۵.۵ m/s.

تست: `waveTank → iraqi:true` ✓ · تانک دشمن پیوسته ۵.۳ m/s حرکت می‌کند ✓ · تانک خودی ۵.۵ m/s به نقطهٔ پاسداری می‌رود (نه پارک) ✓ · صفر خطا.
قلاب تست: `__lbMis.tanksAll()`, `__lbMis.waveTank()`, `__lbMis.allyTank()`.

## 2026-12-24 (۲۷) — سازه‌ها با زمین فرو می‌روند (v3.38)

`updateStructBases(dt)` هر فریم (بعد از `updateFallingStructs`):
- `terrainRev` در `createCrater`/`lbSetFlatTerrain` زیاد می‌شود؛ فقط وقتی زمین عوض شود دوباره حساب می‌کند.
- `site.base.position.y` و `site.mesh.position.y` نرم (k = dt×2.4) به `getTerrainHeight(site.pos)` می‌رسند → **پایگاه در دهانهٔ بمب می‌نشیند**.
- هر قطعه `part.__sink = ground(part.center) − ground(site)` می‌گیرد → روی دیوارهٔ دهانه سرجایش می‌ماند (ممکن است مثبت باشد = بالا آمدن روی لبه).
- `part.__drop = ground(part.center) − __gy0` → اگر بیش از ۱.۲ متر افت کند «نیمه‌فروریخته»: ۰.۹ متر در خاک فرو می‌رود، آوار+گردوخاک، و بر اساس نوع: برجک می‌افتد (`collapsePart`)، سقف انبار پنهان می‌شود، دیوار کج می‌شود.
- پایگاه اصلی (`baseObj.mesh`) هم فرو می‌رود و اگر >۱.۴ متر افت کند کج می‌شود + آوار.
- `fallingStructs` حالا `baseY` را نگه می‌دارد تا برجکِ درون چاله بیرون نپرد.
- **تله**: `__gy0` باید بعد از ساخت `site.parts` مقدار بگیرد (اگر قبلش باشد حلقه روی undefined اجرا و بی‌اثر می‌شود).

تست: پایگاه `y: 0.82 → −5.52 → −12.08` با `gy` ✓ · همهٔ قطعات `sagged` ✓ · برجک افتاد (X) ✓ · آوار ۳۵ ✓ · پایگاه اصلی `0 → −6.4`, `sag: true` ✓ · صفر خطا.

## 2026-12-24 (۲۸) — پایگاه دشمن + موشک کروز + آتش دائمی (v3.39)

### الف) پایگاه دشمن (`enemyBases`)
- `addEnemyBase(x, z)`: آشیانهٔ بتنی + برج مراقبت + باند + دو جنگندهٔ پارک‌شده + پرچم؛ `hp 900`, `solid` به شعاع ۱۲.
- `updateEnemyBases(dt)`: هر ۲۰–۳۲ ثانیه `launchJetFrom(b)` (با `spawnFighterAt`) و هر ۳۶–۶۲ ثانیه `launchCruise(b)`.
- `hurtEnemyBase`: انفجار بزرگ + آوار + خاموش شدن پروازها.
- منابع آسیب: بمب سنگین (۳۰۰/r18)، گلولهٔ تانک (`sh.dmg*2.2`/r8)، راکت بازیکن (`pr.dmg*5`, شعاع ۲۶).
- ادیتور: دکمهٔ «🏭 پایگاه دشمن» و «☄️ شلیک موشک کروز» در تب حمله.

### ب) موشک کروز (`cruiseMissiles`)
- پرواز ارتفاع کم (`ground + 9 ± 4`) با لرزش سینوسی → بدقلق به نظر می‌رسد.
- `malf = 38%`: بعد از ۳–۹ ثانیه با احتمال `dt*0.9` **وسط آسمان منفجر می‌شود** (همان «خوب کار نمی‌کند»).
- برخورد: `createCrater(x, z, 118, 40)` → دهانهٔ ۲۳۶ متری/۴۰ متر عمق + `startFireZone(x, z, 72)`.
- آسیب: واحدها/ABM در ۹۰ متر (۴۰۰)، تانک‌ها (۲۲۰)، سازه‌ها (`damageStructsNear` 400/r70)، بازیکن در ۱۰۰ متر (۳۲۰).

### ج) آتش دائمی (`fireZones`)
- `updateFireZones(dt)`: هر فریم ۴ ذره (۳ آتش + ۱ دود) داخل شعاع؛ هر ۰.۵ ثانیه ۵ آسیب به بازیکن و ۳ به واحدهای داخل شعاع. **هیچ‌وقت خاموش نمی‌شود** (سقف ۶ ناحیه).

- قلاب‌ها: `ebs/ebAt/ebHp/ebTick/cruises/fires/cruiseNow/cruiseHit/terrainY`.
- تست: `ebTick → {jets:3, cruises:1}` ✓ · `terrainY(0,60): 1.8 → −38.2` ✓ · `fires: 1` و دائمی ✓ · صفر خطا.

## 2026-12-24 (۲۹) — دشمن از پایگاه خودش می‌آید + هوش پایگاه (v3.40)

### الف) اسپاون از پایگاه (بدون تل‌پورت)
- `pickEnemyBase()` / `enemySpawnPos(r)` / `spawnEnemyTankFromBase(guard)` / `spawnEnemyAPCFromBase()`.
- `spawnJet()` حالا اگر پایگاه دشمن باشد، از باند آن بلند می‌شود (`ground+38`) و `vel` به سمت مرکز است؛ وگرنه رفتار قدیمی (حلقهٔ ۱۰۵–۱۶۵ متری).
- موج زمینی (`groundWaveTimer`) از `spawnEnemyTankAt()` بی‌مختصات → `spawnEnemyTankFromBase(false)` (که `wps` به `baseObj.pos` می‌دهد و تانک راه می‌افتد).
- اگر هیچ پایگاهی نباشد، `updateEnemyBases` یکی در `(-118,-118)` می‌سازد (داخل دیوار، روی تپه).

### ب) هوش پایگاه دشمن (`enemyBaseThink` هر ۶۰ ثانیه)
- `lvl` تا ۵: `maxHp = 900 + 250*(lvl-1)` و **تعمیر کامل**.
- زره: `hurtEnemyBase` آسیب را با `1/(1+0.22*(lvl-1))` تقسیم می‌کند.
- استحکامات: ۸ کیسه‌شن دور پایگاه (۴ تای آن `solid`) با شعاع `26 + lvl*3`.
- نگهبان: ۱–۲ تانک گشت‌زن دور پایگاه (`t.guard`, ۳ waypoint روی دایرهٔ ۴۴ متری).
- حمله: با احتمال ۰.۶ دو تانک به سمت پایگاه ما؛ در لول ۴+ یک نفربر.
- سرعت پرواز: `jetT/cruiseT` با `1 + 0.22*(lvl-1)` سریع‌تر تخلیه می‌شود؛ اگر پایگاه آسیب ببیند (لول ۲+) با احتمال ۵۰٪ فوراً جنگنده می‌فرستد.
- سقف نیرو: تانک‌ها بیشتر از ۱۴ تا نمی‌شوند.

### تست (بازی باید اجرا شده باشد، وگرنه `dt=0` و همه‌چیز یخ‌زده است!)
- **تله**: تا `menuOpen` باز باشد `dt=0` است؛ برای تست `__lbMis.play()` و `spec(false)` لازم است.
- تانک‌ها: `(-162,-160) → (-156,-154) → (-147,-146) → (-138,-137)` = راه‌افتادن از پایگاه به سمت ما ✓
- جنگنده‌ها: از `z=-150` (باند) به سمت مرکز ✓
- `ebThink` → lvl 3, maxHp 1400 + کیسه‌شن + نگهبان ✓ · صفر خطا
- قلاب‌ها: `play/ebLvl/ebThink/spawnFromBase/tanksPos/jetsPos`

## 2026-12-24 (۳۰) — پایگاه ضدموشک واقعاً نابود می‌شود (v3.41)
- باگ کاربر: «پایگاه نابود نمی‌شود، فقط زیر زمین می‌رود». علت: `hurtABM` فقط `a.mesh` (پرتابگر) را حذف می‌کرد و `a.base` (دیوار/برجک/انبار/پرچم) و `structBases` می‌ماند؛ ضمناً دفن شدن هیچ اثری نداشت.
- `destroyABMSite(a, why)`: از `abmSites` و `structBases` حذف، همهٔ `parts` با `collapsePart` فرومی‌ریزند، `a.mesh` و `a.base` از صحنه حذف، ۳ انفجار زنجیره‌ای + `spawnRubble` + `createCrater`-مانند + `fireZones.push({x,z,r:9,dmgT:0})` (آتش دائمی) + توست.
- `hurtStruct`: اگر همهٔ قطعات `dead` شوند → `destroyABMSite`.
- `damageStructsNear`: خودِ پرتابگرها هم آسیب می‌بینند (`dmg*0.7`).
- `heavyImpact`: `hurtABM(a, 90)` در شعاع ۳۰ متر (قبلاً ۶۰/۲۶).
- دفن: اگر `site.base.position.y < site.__gy0 - 3.2` → `destroyABMSite(site,'buried')`؛ اگر > ۱.۶ متر فرو رفته باشد، `updateABM` شلیک نمی‌کند.
- `site.__gy0` هنگام ساخت ثبت می‌شود.
- **تلهٔ شکل داده**: `fireZones` آرایه‌ای از `{x, z, r, dmgT}` است نه `{pos, r, t}`.
- قلاب‌های تست: `bombAt(x,z)`, `hitABM(dmg)`, `abmInfo()`, `abms()`.
- تست: `abms 1 → 0`, `parts 5 → 0`, `fires 1..2`, صفر خطا؛ هم با دو بمب سنگین و هم با دفن زیر دهانهٔ کروز.

## 2026-12-24 (۳۱) — زمین ۵ کیلومتر مربع + تپه‌ها در حاشیه + کروز فوق‌نادر (v3.42)
- `ARENA = 2236` برای همهٔ حالت‌ها (۵٬۰۰۰٬۰۰۰ m² ≈ ۵ km²)؛ با `?arena=N` هر اندازه‌ای می‌شود (مثلاً `?arena=70` = ۴٬۹۰۰ m²). `BIG_ARENA` همیشه true.
- `SEG = ARENA > 900 ? 200 : 120`؛ مه: `FogExp2(…, ARENA > 900 ? 0.00045 : 0.0011)`.
- `baseTerrainHeight`: `HILL_R0 = HALF*0.50`، `HILL_R1 = HALF*0.84`، `rim = pow(factor,1.55)*118` → دشت صاف مرکزی + رشته‌کوه لبه. ارتفاع نمونه: ۰ → ۵ (۶۱۵m) → ۸۵ (۹۰۰m) → ۱۲۷ (۱۰۰۰m).
- `createCrater`: `vr = max(radius, CELL*1.7)` تا دهانهٔ کوچک هم روی مش دیده شود (CELL با نقشهٔ بزرگ ۱۱m است).
- پایگاه دشمن خودکار در `(-HALF*0.42, -HALF*0.42)` ≈ `(-470,-470)`.
- سرعت تانک/نفربر: `spd = clamp(dist/55, 6, 30)` و `clamp(dist/50, 8, 34)`.
- **کروز**: `cruiseT` دوره‌ای حذف شد؛ فقط `if (!b.lastStand && b.hp <= b.maxHp*0.01)` → یک شلیک انتقامی + توست.
- قلاب‌ها: `ebHurt(dmg)`, `cruises()`, `terrainY(x,z)`, `arena()`.
- تست: `cruises 0` بعد ۸ ثانیه (سالم) · `hp 5/900 → cruises 1` و دیگر تکرار نمی‌شود ✓

## 2026-12-24 (۳۲) — مسیرهای حملهٔ جنگنده + تانک‌شکن ATGM + آرپی‌جی‌زن دشمن (v3.43)
- **کریدور حمله**: `corridorThreat(bearing, fromR, toR)` امتیاز پدافند یک مسیر را می‌دهد (واحدها + پایگاه ABM). `bestCorridor(fromR, exclude)` بین ۱۲ جهت بهترین را انتخاب می‌کند.
- حالت جدید `repos` در `j.atk.st`: جنگنده اول به ورودی کریدور کم‌دفاع می‌رود، بعد شیرجه. وسط شیرجه هر ۳.۵s بازبینی می‌شود؛ اگر مسیر فعلی ≥۱.۴ برابر خطرناک‌تر باشد → `repos` جدید + `jetRouteSwitches++` + توست.
- **ATGM (تانک‌شکن خودی)**: `createATGMVehicleMesh()` (جیپ + برجک دو لوله)، `UNIT_DEFS.atgm` (hp 6، برد ۱۹۰)، شلیک `fireATGM` → `atgmMissiles[]` هدایت‌شونده ۶۲m/s با آسیب ۱۵۰. دکمهٔ ادیتور `ed-atgm`، هزینه ۳۸۰.
- **آرپی‌جی‌زن دشمن**: `rpgSquads[]` + `createRPGSoldierMesh()`؛ از پایگاه دشمن (`spawnRPGFromBase`) راه می‌افتند، در ۱۰۵ متری می‌ایستند و `fireEnemyRPG` می‌زنند (۱۴ آسیب به پایگاه، ۵۵ به واحدها، ۲۸ به بازیکن). سربازان خودی نزدیک (<۴۸m) آن‌ها را می‌زنند.
- **تلهٔ نام**: `fireRPG` از قبل برای آرپی‌جی بازیکن وجود داشت → نسخهٔ دشمن `fireEnemyRPG` نام گرفت.
- قلاب‌ها: `rpgs()`, `rpgAt(x,z)`, `rpgInfo()`, `atgmPut(x,z)`, `atgms()`, `threatAt(b)`, `bestC(r)`, `jetSwitches()`, `jetStates()`, `unitN()`, `unitsHp()`, `etankAt(x,z)`, `tankN()`, `baseHp()`.
- تست: threat(0)=9.67 > threat(π)=7.83 و bestC→3.67 ✓ · ATGM تانک را کشت (tanks 1→0) ✓ · RPG دو واحد پدافندی را نابود کرد (units 2→0) ✓ · صفر خطا.

## 2026-12-24 (۳۳) — قلمرو دشمن + هوش مشترک + دکل تیربار/دوشکا + چرخهٔ شبانه‌روز (v3.44)
- `threatAt(x,z)`: نقشهٔ تهدید نقطه‌ای از برد واحدها (ATGM وزن ۱.۸، نقطه‌زن ۱.۵) + پایگاه ما.
- تانک: هر ۲.۵s اگر `threatAt` > ۰.۸ → وِی‌پوینت دورزدن (۱۶ جهت، ۴۸ متر)؛ HP < ۳۰٪ → عقب‌نشینی به پایگاه دشمن.
- آرپی‌جی: `spread` برای پخش شدن + `focusTarget` برای تمرکز آتش.
- **پاسگاه پیشرو**: `fobs[]`، ساخت ۴ مرحله‌ای هر ۷ ثانیه، حلقهٔ قلمرو ۱۲۰ متری، `inEnemyTerritory` برد واحدهای ما را ×۰.۷ می‌کند، `pickEnemyBase` با ۵۵٪ از پاسگاه‌ها اسپاون می‌کند. سقف ۳، هر ۹۵–۱۴۰s یکی جدید (شب ×۰.۴۵).
- **دکل تیربار** (`tower`, برد ۱۶۵) و **سرباز دوشکا** (`dshk`, برد ۱۳۵): هدف اولویت‌دار پیادهٔ آرپی‌جی → تانک → هواپیما؛ `fireMG` تریسر + شانس خطا (۰.۶۲/۰.۴/۰.۱۸).
- **غذا/خواب**: `MESS` + چادر غذاخوری؛ `s.hunger` (۰.۰۰۷۵/s) و `s.fatigue` (شب ۰.۰۲) → actهای `mess`/`sleep`.
- **چرخهٔ شبانه‌روز**: `dayClock`، `DAY_LEN = 420s`، شب وقتی ۰.۳۰ < clock < ۰.۸۰؛ `btnNight` = خودکار/دستی. `lbApplyBattleTheme` حالا `nightMode` را هم尊重 می‌کند (قبلاً نادیده می‌گرفت).
- شب: اسپاون جنگنده ×۰.۵ و ساخت پاسگاه ×۰.۴۵.
- قلاب‌ها: `fobs()`, `fobNow()`, `fobFast()`, `fobInfo()`, `inTerritory()`, `threatPt()`, `dayInfo()`, `setCycle()`, `setNight()`, `soldierNeeds()`, `makeHungry()`, `forcePick()`, `soldierSpawn()`.
- تست: پاسگاه st=3 و قلمرو ✓ · دکل+دوشکا جوخهٔ آرپی‌جی را کشتند (hp 34→0) ✓ · سرباز گرسنه act=mess ✓ · شب تاریک با نورافکن ✓ · صفر خطا.

## 2026-12-24 (۳۴) — شب/روز ۵+۵ · صلح ۳ دقیقه‌ای · نیسان آبی لاشه‌جمع‌کن (v3.45)
- `DAY_LEN = 600` و شب دقیقاً `dayClock >= 0.5` → ۵ دقیقه روز + ۵ دقیقه شب. دکمه «… — خودکار» و کلیک = دستی.
- **چرخهٔ موج**: `ATTACK_LEN = 150` حمله → `PEACE_LEN = 180` صلح → دوباره. `startPeace()` نیروهای باقی‌مانده را عقب می‌فرستد (جنگنده `peaceFly` → به پایگاه و حذف، تانک `withdraw` → حذف در شعاع ۵۵m، آرپی‌جی حذف).
- در صلح: `updateEnemyBases` با `if (peaceActive) continue` هیچ اسپاونی ندارد؛ `fobT` هم فریز می‌شود.
- **نیسان آبی**: `createNissanMesh()` (کابین آبی + بار + ۴ چرخ)، `nissans[]` با ماشین حالت go/load/leave؛ هر لاشه = `wrecks.splice` + ۴۵ بودجه (`mission.credits`) + توست. حداکثر ۳ لاشه در هر سفر، بعد به کمپ برمی‌گردد.
- **چادر عشایری**: `buildNomadTents()` ۳ چادر + قالیچه در شعاع `ARENA_HALF * 0.5` (حاشیهٔ تپه‌ها). نیسان‌ها از سمت کمپ ولی ۱۰۰–۱۴۰ متری لاشه اسپاون می‌شوند (برای اینکه انتظار طولانی نشود).
- قلاب‌ها: `peace()`, `peaceNow()`, `wreckN()`, `nissanInfo()`, `killTanks()`, `credits()`.
- تست: ۲ نیسان آمدند، یک لاشه برداشتند (wrecks 3→2، sold 1) ✓ · شب/روز ۱۴:۴۷ خودکار ✓ · صفر خطا.

## 2026-12-24 (۳۵) — صلح در شروع بازی + تهدید صفر + بالستیک خودی + ضدبالستیک دشمن (v3.46)
- `resetAll`: `threatLevel = 0` و در پایان `startPeace(); peaceT = 90;` → هر بار «شروع دوباره» با ۹۰ ثانیه صلح و تهدید صفر.
- **بالستیک خودی** (`ballistic`, برد ۵۲۰, هزینه ۶۴۰): `createBallisticTEL()` (کامیون ۶ چرخ + پرتابگر عمودشده)، `fireBallistic` → `ballisticMissiles[]` با پرواز سهموی (`arc = 120 + dist*0.32`)، `impactBallistic`: `createCrater(x, z, 1.15, 0.85)` + انفجار ۴.۶ + آسیب ۳۰۰ به تانک (۲۶m) و ۴۰۰ به آرپی‌جی (۳۰m).
- انتخاب هدف: بزرگ‌ترین تجمع دشمن (شمارش در شعاع ۲۸m) بین تانک/آرپی‌جی/ضدبالستیک، `mCd = 15+rand*7`.
- **ضدبالستیک دشمن** (`abmVehicles[]`): `createABMVehicleMesh()` (کامیون ۸ چرخ + رادار بشقابی چرخان + ۴ لوله + چشمک‌زن قرمز)، HP ۹، هر ۷۵–۱۲۰s پایگاه یکی می‌سازد (سقف ۲). رهگیری: `balIntc` (نه `interceptors` — نام تکراری بود!) با شانس ۰.۴۲–۰.۸۵.
- **تلهٔ نام**: `interceptors` از قبل برای موشک‌های سنگین وجود داشت → آرایهٔ جدید `balIntc` نام گرفت.
- بمب سنگین هم ضدبالستیک را می‌زند (`damageABMVeh(v, 260)`).
- قلاب‌ها: `balN()`, `balFire(x,z)`, `abmVN()`, `abmSpawn(x,z)`, `abmVInfo()`, `threatLvl()`.
- تست: بالستیک یک جوخهٔ ۳ تانکی را با یک موشک نابود کرد (tanks 3→0) ✓ · با ضدبالستیک نزدیک، موشک رهگیری شد (balN 1→0 و تانک هدف زنده ماند) ✓ · صلح شروع t=90 و تهدید ۰ ✓.

## 2026-12-25 (۳۶) — خلبانی جنگنده با آتش دوستانه (v3.47)
- جنگندهٔ پارک‌شده در `PLAYER_JET_HOME = (18, -30)`؛ نزدیک شدن (<12m) → نوار «جنگنده آماده است — E»؛ کلید `E` یا دکمهٔ پنل «✈️ سوار جنگنده» → `toggleJet()`.
- پرواز: `jetFly = {on, pos, yaw, pitch, speed, cool, bombCd, t, mesh}`؛ `updateJetFlight` با W/S (شیب) و A/D (چرخش) + جوی‌استیک؛ کف ارتفاع = زمین+6، سقف ۴۳۰m، سرعت ۵۰–۱۵۵.
- دوربین: بعد از فریم عادی، `chase cam` (عقب ۱۷m، بالا ۶.۵m) + lookAt؛ `playerPos` در پرواز = موقعیت جنگنده.
- سلاح: `jetGun()` (رگبار ۳ گلوله، کول‌داون ۰.۰۹) و `jetBomb()` (بمب با سرعت اولیهٔ رو به جلو ۰.۵۵×سرعت).
- **آتش دوستانه:** `jetHitCheck` و `jetBombImpact` به `baseObj` (پادگان خودی)، `units`، `soldiers` هم آسیب می‌زنند + `friendlyFireWarn()`.
- HUD پرواز: ارتفاع/سرعت/«آتش دوستانه فعال»/«N سازه در حال بهینه‌سازی» (واحدهای با `repairT > 0`) + دکمهٔ «💣 بمب».
- خروج: `E` وقتی ارتفاع < ۱۴m؛ جنگنده همان‌جا پارک می‌شود و بازیکن پیاده می‌شود.
- قلاب‌ها: `jetBoard()`, `jetExit()`, `jetInfo()`, `jetGun()`, `jetBomb()`, `jetPlace(x,y,z,yaw,pitch)`, `optStart()`, `basePos()`, `unitInfo()`, `unitPos()`.
- تست: boarding ✓ · پرواز (alt 9→58) ✓ · رگبار پادگان خودی ۱۵۰→۹۱ ✓ · بمب یک سازهٔ خودی را نابود کرد ✓ · نوار E و شمارندهٔ بهینه‌سازی ✓ · صفر خطا ✓.

## 2026-12-26 (۳۹) — جنگندهٔ پیشرفته + پادگان هوشمند (v3.48)
- **سرعت:** `jetFly.speed` بین ۱۱۰ تا ۳۳۵؛ شیرجه (`pitch < -0.02`) سرعت را ۱۹۰/ث بالا می‌برد، بالا کشیدن ۶۰/ث کم می‌کند.
- **فیزیک سقوط:** `crashJet(why)` → انفجار + دهانه + `playerHP=0` + `die()` + حذف مش جنگنده + `crashT = 10s`؛ احیای خودکار در `updateJetWeapons` با `ensurePlayerJet()`.
  - شرایط سقوط: `altG < 7 && pitch < -0.12` یا `altG < 3.2 && speed > 240` یا برخورد با واحد خودی (<10m, ±12m ارتفاع) یا پادگان (<17m, <16m ارتفاع).
- **شلیک پیوسته:** `fireHeld` (pointerdown/up + Space) و در حلقه: `if (jetFly.on && fireHeld) jetWeapon === "bomb" ? jetBomb() : jetGun()`.
- **سوئیچ سلاح:** `jetWeapon = "gun" | "bomb"`؛ دکمهٔ گرد (`jetBombBtn`) فقط تغییر سلاح می‌دهد؛ دکمهٔ شلیک هر دو را پیوسته می‌زند.
- **پادگان کامل از آغاز:** `equipGarrison()` ۹ نوع را با `addUnit` در حلقهٔ ۲۶–۹۵ متری پادگان مستقر و همه را سطح ۳ می‌کند.
- **هوش مصنوعی دو طرف:** `friendlyGarrisonAI` (گسترش/ارتقا با `addXP`/ترمیم هر ۱۳–۲۲s) و `enemyGarrisonAI` (`spawnABMVehicle`, `spawnJetKind`, `addXP` هر ۱۲–۲۰s).
- جنگندهٔ خودیِ AI وجود ندارد؛ `jets` فقط دشمن است.
- قلاب‌ها: `garrisonInfo()`, `equipNow()`, `weapon()`, `toggleWeapon()`, `crashTest()`, `crashT()`, `aiNow()`.
- تست: پادگان ۹ نوع سطح ۳ ✓ · رشد خودکار ✓ · سرعت ۱۱۰→۲۲۴ شیرجه ✓ · سقوط → مرگ + جنگندهٔ یدکی ✓ · شلیک پیوسته ۹→۱۵ ✓ · صفر خطا ✓

## 2026-12-27 (۴۱) — نبرد هوایی تمام‌عیار + رفع بمباران پایگاه خالی (v3.49)
- `updateAirWar(dt)` در حلقهٔ اصلی: فقط وقتی `jetFly.on` و `playerSide === "def"`.
  - `airWarT` هر `max(4, 12 - kills*0.7 - threatLevel*0.5)` ثانیه یک رهگیر (`spawnAirInterceptor`) تا سقف ۶.
  - `aaDeployT` هر ۱۶–۲۴s یک سایت ضدهوایی دشمن (`deployEnemyAA`) تا سقف ۴؛ ۷۰٪ نزدیک بازیکن.
- رهگیر: `j.ace = true` و در `updateAirTarget` شاخهٔ `updateAirInterceptor` (تعقیب، حفظ فاصله، رگبار با پیش‌بینی سرعت هدف، گلوله ۷۰۰ m/s).
- آسیب: `jetIncoming` + `segDistToPoint` (برخورد پیوسته) → `damageJet(6|5)`؛ جان جنگنده ۱۶۰، ترمیم ۹/ث بعد از ۴ ثانیه بدون اصابت.
- `jetHitCheck` حالا `jets` (۱۲m) و `enemyAASites` (۱۲m ×۳ آسیب) را هم می‌زند؛ هر رهگیر کشته‌شده `airWarKills++`.
- **رفع باگ «بمباران بی‌پایان پایگاه خالی»**: `pickJetTarget` واحدهای مرده و سایت‌های مرده را رد می‌کند، و اگر `baseObj.dead && units.length === 0` یا بازیکن مرده → null؛ جنگندهٔ بدون هدف بعد ۱۰ ثانیه `peaceFly = true` می‌شود (به پادگان دشمن برمی‌گردد و حذف می‌شود). پایان نبرد هوایی هم رهگیرها را `peaceFly` می‌کند نه بمباران.
- قلاب‌ها: `airWar()`, `airWarNow()`, `jetHp(v)`.
- تست: ۳–۴ رهگیر + ۳–۴ سایت ضدهوایی ✓ · جان ۱۶۰→۱۰۰ در ۹ ثانیه نبرد ✓ · سقوط → مرگ ✓ · پس از مرگ: aces=0، incoming=0، baseHp بدون تغییر در ۳۰ ثانیه ✓ · صفر خطا ✓

## 2026-12-27 (۴۲) — سرعت جنگندهٔ دشمن وابسته به سطح تهدید
- سرعت رهگیر به مقدار عادی برگشت (خط `j.speed = 96` حذف شد)؛ پایه همان `46 + rand·12` است.
- `jetThreatSpeed() = 1 + (threatLevel - 1) * 0.06` در سه نقطه ضرب می‌شود: گشت (`updateAirTarget`)، رهگیر (`updateAirInterceptor`)، عقب‌نشینی (`peaceFly`).
- نتیجهٔ تست: تهدید ۱ → ۵۰–۵۷ · تهدید ۳ → ۶۳ · تهدید ۶ → ۸۰ · تهدید ۱۰ → ۱۰۰ (m/s).
- قلاب‌ها: `threatSet(v)`, `jetSpeeds()`.

## 2026-12-27 (۴۳) — بودجهٔ اولیه ۹۹۰۰۰
- `MISSION_MODES[0].credits`: `Infinity` → **۹۹۰۰۰** (حالت «آزاد (تمرین)») و مقدار اولیهٔ `mission.credits` هم ۹۹۰۰۰.
- با این تغییر `spendCredits` واقعاً خرج را کم می‌کند (قبلاً برای free همیشه true بود) و بازیافت لاشه (+۴۵) هم به بودجه اضافه می‌شود.
- مأموریت‌های موجی همان بودجهٔ خودشان را دارند (۱۵۰۰ تا ۳۴۰۰).

## 2026-12-28 (۴۴) — صفحهٔ انتخاب حالت مستقل (v3.50)
- `#menu` حالا اپک و تمام‌صفحه است (`z-index: 200`, `background: #060a0e` + گرادیان) و اسکرول‌پذیر؛ `.menu-screen` + `.ms-grid` + `.mode-card` (کارت‌های ۲۱۵px+) با دکمهٔ «شروع ▸».
- **هیچ چیز قبل از انتخاب شروع نمی‌شود:** `for (let i = 0; i < 3; i++) spawnJet();` از بارگذاری ماژول حذف شد؛ هواگردها فقط در `applyModeInPlace` ساخته می‌شوند. در boot با `?mode=air` هم `applyModeInPlace("air")` صدا زده می‌شود (قبلاً صفحهٔ خالی می‌ماند).
- محافظ لمس تصادفی: `menuShownAt` و رد کردن کلیک‌های زیر ۴۵۰ms در هندلر `.menu-btn`.
- `gameStarted` + `#menu-resume`: دکمهٔ 🏠 صفحهٔ انتخاب را با «ادامهٔ بازی» باز می‌کند (بازی پشت صفحه پاز می‌ماند، `dt=0`).
- تست: boot → منو و **۰ هواگرد** ✓ · کلیک فوری نادیده ✓ · انتخاب air → ۴ هواگرد ✓ · ادامه ✓ · موبایل ۳۹۰×۸۴۴ بدون سرریز ✓ · صفر خطا ✓

## 2026-12-28 (۴۵) — صلح بی‌شلیک + تیربار قابل‌اصابت (v3.50 build 46)
- **باگ شروع بازی:** `applyModeInPlace` بعد از `startPeace()` چهار جنگنده می‌ساخت، پس در «زمان صلح» هم بمباران/رگبار شروع می‌شد. حالا در `updateAirTarget` شاخهٔ `peaceActive && !j.peaceFly` هست: دور پادگان دشمن (شعاع ۱۹۰، ارتفاع +۱۷۰) می‌چرخند و **شلیک نمی‌کنند**.
- تست صلح: ۲۰ ثانیه → `bullets 0, rockets 0, airBombs 0, baseHp 150→150` ✓
- **تیربار جنگنده:** سرعت گلوله ۳۴۰→۸۲۰، دمیج ۲.۶→۳.۲، آسیب ×۱.۷→×۱.۸، شعاع برخورد ۱۲→۲۰، و «کامپیوتر نشانه‌روی» (`jetGun`): نزدیک‌ترین هواگرد/سایت دشمن در مخروط ۰.۳ رادیان و برد ۵۲۰m با پیش‌بینی حرکت هدف نشانه گرفته می‌شود (spread ۰.۰۱۲).
- تست: در فاصلهٔ ۲۴۰ متری، ۳۰ گلوله → ۳ هواگرد ساقط (۴→۱) ✓
- **سرعت:** سقف `jetThreatSpeed = 1 + min(7, تهدید−۱) × ۰.۰۴۵` (حداکثر +۳۱٪، قبلاً بی‌سقف +۶٪/پله).
- قلاب‌های تست: `jetTarget()`, `jetCount()`, `peaceInfo()`.

## 2026-12-29 (۴۷) — فرودگاه قدیمی پشت کوه‌ها + رفع انفجار فوری جنگنده (v3.51)
- **باگ:** جنگندهٔ بازیکن در `PLAYER_JET_HOME = (18,0,-30)` بود، یعنی وسط میدان و داخل حلقهٔ استقرار سازه‌های خودی؛ با سوارشدن، `crashJet("برخورد با …")` یا آتش دشمن فوراً منفجرش می‌کرد.
- **`AIRFIELD = { x: 302, z: 655, r: 138, ang: 0.62 }`**: در تپه‌های پشت خط خودی (~۶۳۴ متر از پادگان، پادگان دشمن ۱۳۶۳ متر فاصله). `AIRFIELD.y = baseTerrainHeight(...) ≈ 31.9`.
- `airfieldFlatten(x,z,h)` در `getTerrainHeight` و در حلقهٔ ساخت `terrainGeo` → پد صاف و هم‌تراز با فیزیک/رندر. `airfieldNear(x,z,m)` هم برای استثناها.
- `buildAirfield()` (قبل از `buildNomadTents()`): باند ۵۸×۳۰۰ آسفالت + خط‌چین، ۱۰ چراغ، آشیانهٔ نیم‌استوانه، برج مراقبت، بادسنج، ۳ لاشه و حلقهٔ کیسهٔ شن. در `place()` باید `rotation.order = "YXZ"` باشد وگرنه باند عمودی می‌ایستد.
- `PLAYER_JET_HOME` روی باند: `(AIRFIELD.x + sin(ang)*26, 0, AIRFIELD.z + cos(ang)*26)`.
- **ایمنی سوارشدن:** `jetFly.invuln = 3.5` + `damageJet` گارد + شروع از +۱۲ متر؛ برخورد با سازه‌ها و زمین تا `jetFly.t > 0.8` نادیده گرفته می‌شود.
- `deployEnemyAA`: اگر نقطه داخل `airfieldNear(x,z,90)` افتاد → نزدیک پادگان دشمن مستقر می‌شود.
- **جابه‌جایی سریع:** `#tt-btn` (بالای دکمهٔ شلیک) + `fastTravel()` بین `startPos` و ۹ متری جنگنده؛ دکمهٔ پنل (`#rc-jet`) هم اگر دور باشی اول می‌برد و در زدن بعد سوار می‌کند.
- قلاب‌ها: `travel()`, `fieldInfo()`, `fieldDbg()`.
- تست: پد صاف y=31.9 ✓ · سفر به فرودگاه ✓ · سوارشدن → ۱۱ ثانیه سالم (alt 49.6) ✓ · باند در اسکرین‌شات ✓ · صفر خطا ✓
