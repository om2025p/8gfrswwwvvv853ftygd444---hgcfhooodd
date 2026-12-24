# three-mesh-bvh (موتور خط دید)

- پروژه: https://github.com/gkjohnson/three-mesh-bvh
- نسخه: 0.8.3 (build/index.module.js از npm)
- مجوز: MIT (فایل `three-mesh-bvh.LICENSE`)
- کاربرد در این بازی: ساخت BVH روی جعبهٔ سنگرها و استفاده از `raycastFirst`
  برای «چک خط دید» قبل از شلیک سربازها (`lbBVHBlocked` در index.html).
- نکته: با import map در `index.html`، ایمپورت `three` داخل این کتابخانه به
  `./three.module.js` خودمان وصل می‌شود (همان نمونهٔ ماژول).
