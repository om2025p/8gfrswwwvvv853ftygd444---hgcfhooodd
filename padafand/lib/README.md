# موتورهای گیت‌هاب داخل بازی

## ۱) three-mesh-bvh — خط دید
- پروژه: https://github.com/gkjohnson/three-mesh-bvh
- نسخه: 0.8.3 (build/index.module.js از npm) — مجوز MIT (`three-mesh-bvh.LICENSE`)
- کاربرد: BVH روی جعبهٔ سنگرها + `raycastFirst` برای `lbBVHBlocked` / `lbHasLOS`.
- اتصال: با import map در `index.html`، ایمپورت `three` داخل کتابخانه به `./three.module.js` می‌رسد.

## ۲) Rapier — فیزیک گلوله
- پروژه: https://github.com/dimforge/rapier.js (@dimforge/rapier3d-compat)
- نسخه: 0.14.0 (rapier.es.js، WASM داخل فایل) — مجوز Apache-2.0 (`rapier3d.LICENSE`)
- کاربرد: `lbPhysInit/lbPhysFire/lbPhysStep` — گلولهٔ AI به‌جای hitscan، جسم دینامیک با
  سرعت ۶۲۰ m/s، `gravityScale 0.5` و CCD؛ برخورد با سنگر/سرباز/بازیکن از رویدادهای تماس.
- اگر لود نشود (`lbPhysFailed`) بازی خودکار به مسیر hitscan قبلی برمی‌گردد.
