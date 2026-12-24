# Soldier_LowPoly — کاراکتر سرباز Low Poly

مأموریت ۰۰۱ — انتخاب، دانلود و تأیید سلامت مدل سه‌بعدی سرباز برای بازی.
تاریخ: ۲۰۲۵-۱۲-۲۳ | تهیه‌شده با بررسی واقعی فایل‌ها (دانلود + باز کردن در Blender 4.3.2 + assimp 5.4 + three.js r169)

---

## ۱) مدل انتخاب‌شده

| مورد | مقدار |
|---|---|
| نام مدل | **Low Poly Soldier with weapons** |
| سازنده | **Casti_131** (انتشار: ۱۱ ژانویه ۲۰۱۷) |
| منبع اصلی | https://opengameart.org/content/low-poly-soldier-with-weapons |
| مجوز | **CC0 1.0** (Public Domain — استفادهٔ تجاری و غیرتجاری بدون ذکر منبع، ذکر منبع اختیاری) |
| فرمت اصلال | `.blend` (Blender) + تکسچرهای PNG |
| فرمت‌های آمادهٔ بازی در این پوشه | ★ `Soldier_LowPoly_GameReady.glb` (فقط سرباز مرد، قد دقیقاً ۱٫۸ متر، پا روی زمین، تکسچر جاسازی‌شده، + تفنگ جدا) — `Soldier_LowPoly_Textured.glb` (مرد+زن+۸ سلاح، تکسچر جاسازی‌شده) — `Soldier_LowPoly.glb` (همان بسته با رنگ ساده) |
| تعداد Polygon | **۴۷۹ مثلث برای بدن هر سرباز** (۲۶۹ ورتکس) — کل بسته با سلاح‌ها **۱٬۶۶۶ مثلث** |
| اسکلت | ✅ **Rig کامل، ۲۵ استخوان** (مرد + زن، هر کدام اسکلت جدا) + استخوان‌های IK (آرنج، زانو، پا) |
| انیمیشن | ⚠️ سه کلیپ کوتاه دارد (`male soldier anims` ۰٫۸۳s، `male soldier anims.001` ۰٫۸۳s، `Sniper_RifleAction` ۰٫۲۰s) — **چرخهٔ walk/run ندارد**؛ اسکلت IK آماده است و چرخهٔ راه‌رفتن به‌راحتی روی آن ساخته می‌شود |
| محتوا | بدن کامل (سر، تنه، دست، پا، بوت، دستکش)، کلاه‌خود با ویزور، جلیقهٔ تاکتیکی، پاچ‌های مهمات + **۸ سلاح جدا**: Assault_Rifle, Sniper_Rifle, Shotgun, Submachinegun, Machinegun, Machine_Pistol, Pistol, Grenade_Launcher (+ Drone) |
| ابعاد | ارتفاع بدن ۴٫۳۹ واحد → برای قد ~۱٫۸ متر، `scale = 0.41` |
| جهت رو | در glTF رو به **-Z** (استاندارد) |

### چرا این مدل؟
- تنها کاندیدای CC0 که هم **Rig کامل** دارد، هم **فوق‌العاده کم‌پالیگان** است (۴۷۹ مثلث در برابر ~۵٬۰۰۰ مدل‌های دیگر) — برای ده‌ها سرباز هم‌زمان در مرورگر عالی است.
- ست کامل نظامی + سلاح‌های متنوع، دقیقاً همان چیزی که یک بازی پدافند لازم دارد.
- تکسچر پالت ۶۴×۳۲ (کم‌حجم) و UVMap سالم → هم می‌شود تکسچر داد هم رنگ ساده.

---

## ۲) مقایسهٔ کاندیداها (بررسی واقعی، نه فقط لینک)

| # | مدل | سازنده | منبع | مجوز | فرمت | پالیگان | اسکلت | انیمیشن | نتیجه |
|---|---|---|---|---|---|---|---|---|---|
| ۱ | **Low Poly Soldier with weapons** | Casti_131 | OpenGameArt | **CC0** | blend → GLB | ۴۷۹ (بدن) | ✅ ۲۵ استخوان | ⚠️ ۳ کلیپ کوتاه | ✅ **انتخاب شد** |
| ۲ | Rigged Lowpoly WW2 Soldier | nisu | OpenGameArt | **CC0** | FBX + PNG | ۵٬۰۷۵ | ✅ ۴۲ استخوان | ❌ ندارد | ✔ ذخیره شد در `alternatives/` |
| ۳ | Low Poly Modern Soldier (rigged) | erik90mx (BlendSwap) | OpenGameArt | **CC0** | blend | چند هزار (پراکنده) | ✅ ولی صحنه پر از آبجکت کنترل | نامعلوم | ✖ متریال/تکسچر نوددار ندارد، صحنه شلوغ |
| ۴ | Character: US soldier (Paratrooper) | knik1985 | OpenGameArt | CC-BY 3.0 | blend | ۶٬۰۳۶ | ✅ Rigify ۲۱۷ استخوان | ✅ Idle/Run/Jump/Crawl/Push | ✔ کامل ولی سنگین و نیازمند ذکر منبع |
| ۵ | Low Poly PSX Style Medieval Soldier | mujtaba-io | OpenGameArt | **CC0** | blend + jpg/png | ۸۶۶ | ✅ ۱۸ استخوان | ✅ ۵ کلیپ (idle/walk/…) | ✔ عالی ولی **قرون‌وسطایی** (نیزه/زره) |
| ۶ | Futuristic 3D Soldier | rickomax | OpenGameArt | **CC0** | FBX + png | ۱٬۸۴۶ | ❌ بدون اسکلت | ❌ | ✖ Rig ندارد |
| ۷ | Elite Soldier Model | hc | OpenGameArt | CC-BY 3.0 / CC-BY-SA 3.0 | obj/mtl/mm3d | ~۲٬۰۰۰ | ❌ | ❌ | ✖ Rig ندارد و مجوز SA |
| ۸ | Sci-fi Soldiers 2 | Irondust | OpenGameArt | **CC0** | FBX قدیمی + TGA | نامعلوم | نامعلوم | نامعلوم | ✖ FBX با نسخهٔ قدیمی؛ assimp: «old format version» — قابل تأیید نبود |

**سایت‌هایی که دانلود مستقیم ندادند (شفاف گزارش می‌شود):**
- **Sketchfab**: دانلود مدل نیاز به حساب کاربری و لاگین دارد (بدون ورود، فایل قابل دریافت نیست).
- **CGTrader / TurboSquid / Fab**: دانلود نیاز به ثبت‌نام/خرید دارد.
- **Poly Pizza**: پاسخ ۴۰۳ (محافظ Cloudflare) به درخواست‌های غیرمرورگری؛ دانلود مستقیم از CLI ممکن نشد.
- **Kenney**: سایت باز است ولی مجموعهٔ کاراکتر نظامی آماده ندارد (سبک blocky/mini، بدون سرباز نظامی واقعی).

---

## ۳) ساختار پوشه

```
Assets/Characters/Soldier_LowPoly/
├── Soldier_LowPoly_GameReady.glb  ← ★ پیشنهادی: فقط سرباز مرد، ۱٫۸ متر، پا روی زمین — ۱۰۹KB
├── Soldier_LowPoly_Textured.glb   ← بستهٔ کامل (مرد+زن+۸ سلاح) با تکسچر جاسازی‌شده — ۲۰۴KB
├── Soldier_LowPoly.glb            ← بستهٔ کامل با رنگ ساده (بدون تکسچر) — ۲۰۰KB
├── README.md                      ← همین گزارش
├── LICENSE.txt                    ← متن مجوز CC0 + منبع و اتریبیوشن
├── source/
│   ├── low_poly_soldier.zip       ← آرشیو اصلی دانلودشده (دست‌نخورده)
│   └── soldier.blend              ← فایل اصلال Blender
├── textures/
│   ├── soldier.png                ← پالت لباس (۶۴×۳۲)
│   └── gear.png                   ← پالت تجهیزات (۶۴×۳۲)
├── preview/
│   ├── front.png, side.png, back.png, three_quarter.png  ← رندر Cycles از خودت فایل
│   ├── in_threejs.png             ← تست بارگذاری در three.js r169 (T-pose)
│   └── author_preview.png         ← تصویر پیش‌نمایش سازنده
└── alternatives/
    ├── LowpolySoldier.fbx         ← سرباز WW2 (CC0) — جایگزین با ۴۲ استخوان
    ├── LowpolySoldier_Texture.png
    ├── WW2_Soldier_German.glb     ← همان مدل، تبدیل‌شدهٔ FBX→GLB
    ├── lowpolysoldier.zip         ← آرشیو اصلی جایگزین
    └── ww2_preview_oga.png
```

---

## ۴) بررسی سلامت فایل (Health Check)

| تست | نتیجه |
|---|---|
| ZIP سالم و استخراج‌شده | ✅ `soldier.blend` + `soldier.png` + `gear.png` + `preview.png` |
| باز شدن در Blender 4.3.2 | ✅ ۲ آرماچر (۲۵ استخوان هر کدام)، ۲ مش بدن (۲۶۹v/۴۷۹f)، ۱۲ آبجکت سلاح/تجهیزات، UVMap موجود |
| اکسپورت GLB (با اسکین و انیمیشن) | ✅ ۱۲ مش، ۲ SkinnedMesh، ۳ انیمیشن، متریال‌های نوددار با تکسچر |
| assimp 5.4 `info` روی GLB | ✅ پارس شد: Faces ۱٬۶۶۶ — Bones ۴۲ — Animations ۳ — Primitive: triangles |
| بارگذاری در three.js r169 (Chromium headless) | ✅ بستهٔ کامل: `{meshes:12, skinned:2, tris:1666, bones:50, textures:12, hasMale:true}` — نسخهٔ GameReady: `{meshes:2, skinned:1, tris:555, bones:25, textures:2, animations:2}` + اسکرین‌شات `preview/in_threejs.png` |
| جاسازی تکسچر در GLB | ✅ نسخهٔ `_Textured`: ۱۲ متریال با map (image داخل GLB) |
| فایل خراب/ناقص | ❌ مشاهده نشد |

---

## ۵) نکات استفاده در بازی

```js
// three.js — نسخهٔ GameReady (بدون نیاز به مقیاس‌دهی)
const gltf = await new GLTFLoader().loadAsync('Assets/Characters/Soldier_LowPoly/Soldier_LowPoly_GameReady.glb');
const soldier = gltf.scene;               // قد ۱٫۸ متر، پا روی y=0
scene.add(soldier);
// سلاح را به استخوان دست راست بچسبان
const rifle = soldier.getObjectByName('Assault_Rifle');
rifle.position.set(0, 0, 0); rifle.rotation.set(0, 0, 0);
soldier.getObjectByName('HAND.R').add(rifle);
// انیمیشن‌ها
const mixer = new THREE.AnimationMixer(soldier);
gltf.animations.forEach((c) => mixer.clipAction(c).play());
```

اگر بستهٔ کامل (`Soldier_LowPoly_Textured.glb`) را خواستی: `soldier = gltf.scene.getObjectByName('Soldier_Male_Mesh').parent; soldier.scale.setScalar(0.41);`

**نام استخوان‌ها:** `ROOT, ABD, THIGH.R/L, CALF.R/L, FOOT.R/L, RIBS, HEAD, VISOR, UA.R/L, LA.R/L, HAND.R/L` + استخوان‌های IK: `IK_ELBOW.R/L, IK_KNEE.R/L, IK_FOOT.R/L`.
**پالیگان:** ۴۷۹ مثلث برای بدن هر سرباز — با ۱۰۰ سرباز ≈ ۴۸ هزار مثلث (کاملاً سبک برای موبایل).

---

## ۶) هش‌ها (SHA-256)

```
8c78200c4a2c5f376eac4472ae9faabdcb34e0ff24629a96b66015173cc1f552  Soldier_LowPoly_GameReady.glb
84d17c4225b9294c94eb78c501ab4d5f7d04c76b51db3dc8f5406c4c08cbd8f1  Soldier_LowPoly.glb
b03111e802dd6dbb3d38c141579f8368a08aba293a479c3863918994187d13b1  Soldier_LowPoly_Textured.glb
2e96f96f77865009ad756b99b4212eb7fb6fe3faaed2a6e5372df052b12b7fdb  source/low_poly_soldier.zip
e5abab6089d66181f755d8878a7ee08c89a0d0358e527b379db86022626b22e0  alternatives/LowpolySoldier.fbx
2e0e23d9d8793c858de8aa5d9b8fdda03944842ddaac32988e610daafa22492c  alternatives/WW2_Soldier_German.glb
```

---

## ۷) چطور مدل را ببینم؟

**الف) نمایشگر زندهٔ تعاملی (بدون نصب چیزی):**
`https://work-1-bynwetnqpbcflwdk.prod-runtime.all-hands.dev/viewer.html`
اگر نسخهٔ قدیمی (با نور آبی) را دیدی، یک‌بار `Ctrl + F5` بزن. کد صفحه در `tools/viewer.html` و کنارش پوشهٔ `model/` (three.js + GLB) لازم است.
چرخش با درگ، زوم با چرخ ماوس، دکمه‌های «جلو/کنار/پشت/بالا»، پخش کلیپ‌های انیمیشن، نمایش استخوان‌ها (Skeleton) و وایرفریم، و انتخاب بین سه نسخهٔ GLB.

**ب) عکس‌های آماده:** `preview/front.png`, `side.png`, `back.png`, `three_quarter.png`, `in_threejs.png`

**ج) روی سیستم خودت:**
- ویندوز ۱۰/۱۱: روی `Soldier_LowPoly_GameReady.glb` دوبار کلیک کن → برنامهٔ **3D Viewer** باز می‌شود.
- Blender: `File → Import → glTF 2.0 (.glb/.gltf)`
- مرورگر: فایل GLB را در https://gltf-viewer.donmccurdy.com بکش و رها کن.
