/*!
 * monthly-bubbles.js — خلاصهٔ ماهانهٔ درصدها (دکمهٔ کم‌پیدا + حباب هر ماه)
 *
 * استفاده در هر صفحهٔ «ثبت درصد»:
 *   <script src="../monthly-bubbles.js" data-key="gold_percents" data-accent="#d4af37"></script>
 *
 * برای هر ماه شمسی: تعداد روزهای مثبت/منفی و درصد کل آن ماه، زیر حباب همان ماه.
 * هیچ داده‌ای نمی‌نویسد؛ فقط localStorage را می‌خواند.
 */
(function () {
    'use strict';
    if (window.__emrMonthlyBubbles) return;
    window.__emrMonthlyBubbles = true;

    var script = document.currentScript;
    var STORAGE_KEY = script && script.getAttribute('data-key');
    var ACCENT = (script && script.getAttribute('data-accent')) || '#3fc9e6';
    if (!STORAGE_KEY) return;

    var FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    function fa(n) {
        return String(n).replace(/\d/g, function (d) { return FA_DIGITS[+d]; });
    }

    function toEnglishDigits(str) {
        return String(str)
            .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); })
            .replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); });
    }

    function normalizeTs(raw) {
        if (raw === null || raw === undefined || raw === '') return null;
        var ts;
        if (typeof raw === 'number') {
            ts = raw;
        } else {
            var str = toEnglishDigits(String(raw)).trim();
            ts = /^\d+(\.\d+)?$/.test(str) ? Number(str) : Date.parse(str);
        }
        if (!isFinite(ts) || ts <= 0) return null;
        if (ts < 1e11) ts *= 1000;                       // ثانیه → میلی‌ثانیه
        if (ts < 946684800000 || ts > 4102444800000) return null;  // بیرون از ۲۰۰۰..۲۱۰۰
        return ts;
    }

    function normalizeValue(raw) {
        if (raw === null || raw === undefined) return NaN;
        var str = toEnglishDigits(String(raw)).replace(/[٬،,\s]/g, '').replace(/%/g, '');
        return parseFloat(str);
    }

    function readRecords() {
        var raw;
        try { raw = localStorage.getItem(STORAGE_KEY); } catch (e) { return []; }
        if (!raw) return [];
        var parsed;
        try { parsed = JSON.parse(raw); } catch (e) { return []; }
        var list = Array.isArray(parsed) ? parsed
            : (parsed && Array.isArray(parsed.percents)) ? parsed.percents : [];
        var out = [];
        for (var i = 0; i < list.length; i++) {
            var rec = list[i] || {};
            var value = normalizeValue(rec.value !== undefined ? rec.value : rec.percent);
            var ts = normalizeTs(rec.timestamp !== undefined ? rec.timestamp : rec.date);
            if (!isFinite(value) || ts === null) continue;
            out.push({ value: value, ts: ts });
        }
        out.sort(function (a, b) { return a.ts - b.ts; });
        return out;
    }

    var monthFmt = null;
    try {
        monthFmt = new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: 'long' });
    } catch (e) { monthFmt = null; }

    function monthLabel(ts) {
        if (monthFmt) {
            var parts = monthFmt.formatToParts(new Date(ts));
            var month = '', year = '';
            parts.forEach(function (p) {
                if (p.type === 'month') month = p.value;
                if (p.type === 'year') year = p.value;
            });
            return { month: month, year: year };
        }
        var d = new Date(ts);
        return { month: String(d.getMonth() + 1), year: String(d.getFullYear()) };
    }

    function groupByMonth(records) {
        var map = {};
        records.forEach(function (r) {
            var lab = monthLabel(r.ts);
            var key = lab.year + '/' + lab.month;
            if (!map[key]) {
                map[key] = { key: key, month: lab.month, year: lab.year, pos: 0, neg: 0, zero: 0, total: 0, lastTs: r.ts };
            }
            var m = map[key];
            if (r.value > 0) m.pos++;
            else if (r.value < 0) m.neg++;
            else m.zero++;
            m.total += r.value;
            if (r.ts > m.lastTs) m.lastTs = r.ts;
        });
        return Object.keys(map).map(function (k) { return map[k]; })
            .sort(function (a, b) { return b.lastTs - a.lastTs; });
    }

    var CSS = [
        '.mb-fab{position:fixed;inset-inline-start:12px;bottom:92px;z-index:2147482000;',
        'width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.16);',
        'background:rgba(10,18,26,.72);color:#e9f3fb;font-size:19px;line-height:1;',
        'display:flex;align-items:center;justify-content:center;cursor:pointer;',
        'opacity:.34;transition:opacity .18s ease,transform .18s ease;',
        'box-shadow:0 4px 14px rgba(0,0,0,.35);-webkit-tap-highlight-color:transparent}',
        '.mb-fab:hover,.mb-fab:focus-visible,.mb-fab:active{opacity:1;transform:scale(1.06)}',
        '.mb-fab:focus-visible{outline:2px solid ' + ACCENT + ';outline-offset:2px}',
        '.mb-overlay{position:fixed;inset:0;z-index:2147482100;display:none;',
        'align-items:center;justify-content:center;padding:16px;background:rgba(2,8,14,.72)}',
        '.mb-overlay.open{display:flex}',
        '.mb-card{width:100%;max-width:520px;max-height:88vh;overflow-y:auto;',
        'background:rgba(10,18,26,.98);border:1px solid rgba(255,255,255,.14);',
        'border-radius:20px;padding:16px;color:#eef6fd;box-shadow:0 18px 50px rgba(0,0,0,.6)}',
        '.mb-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px}',
        '.mb-title{font-size:1.02rem;font-weight:700;display:flex;align-items:center;gap:8px}',
        '.mb-close{width:44px;height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.2);',
        'background:rgba(255,255,255,.08);color:#eef6fd;font-size:18px;cursor:pointer}',
        '.mb-sum{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 14px;font-size:.78rem}',
        '.mb-chip{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);',
        'border-radius:999px;padding:5px 10px;white-space:nowrap}',
        '.mb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:14px 10px}',
        '.mb-item{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}',
        '.mb-bubble{width:104px;height:104px;border-radius:50%;display:flex;flex-direction:column;',
        'align-items:center;justify-content:center;gap:2px;color:#fff;',
        'background-color:' + ACCENT + ';' +
        'background-image:radial-gradient(circle at 30% 24%,rgba(255,255,255,.40),transparent 46%),' +
        'linear-gradient(160deg,rgba(255,255,255,.10) 0%,rgba(0,0,0,.34) 100%);',
        'border:1px solid rgba(255,255,255,.28);box-shadow:inset 0 -8px 18px rgba(0,0,0,.35),0 6px 16px rgba(0,0,0,.35)}',
        '.mb-bubble .mb-m{font-size:.86rem;font-weight:700;line-height:1.2}',
        '.mb-bubble .mb-y{font-size:.68rem;opacity:.92}',
        '.mb-bubble .mb-n{font-size:.66rem;opacity:.92;margin-top:2px}',
        '.mb-total{font-size:.95rem;font-weight:800;direction:ltr;unicode-bidi:isolate}',
        '.mb-total.up{color:#34d399}.mb-total.down{color:#f87171}.mb-total.flat{color:#cbd5e1}',
        '.mb-cnt{font-size:.7rem;color:#c3d3e2;display:flex;gap:6px;flex-wrap:wrap;justify-content:center}',
        '.mb-empty{padding:26px 10px;text-align:center;color:#c3d3e2;font-size:.86rem;line-height:1.9}',
        '@media (max-width:380px){.mb-bubble{width:92px;height:92px}.mb-grid{grid-template-columns:repeat(2,1fr)}}',
        '@media (prefers-reduced-motion:reduce){.mb-fab{transition:none}}'
    ].join('');

    function injectStyles() {
        var st = document.createElement('style');
        st.id = 'emr-monthly-bubbles-style';
        st.textContent = CSS;
        document.head.appendChild(st);
    }

    var overlay = null, gridEl = null, sumEl = null, lastFocus = null;

    function buildModal() {
        overlay = document.createElement('div');
        overlay.className = 'mb-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', 'خلاصهٔ ماهانهٔ درصدها');
        overlay.innerHTML =
            '<div class="mb-card">' +
                '<div class="mb-head">' +
                    '<div class="mb-title"><span aria-hidden="true">📅</span> خلاصهٔ ماهانه</div>' +
                    '<button type="button" class="mb-close" aria-label="بستن">✕</button>' +
                '</div>' +
                '<div class="mb-sum"></div>' +
                '<div class="mb-grid"></div>' +
            '</div>';
        document.body.appendChild(overlay);
        gridEl = overlay.querySelector('.mb-grid');
        sumEl = overlay.querySelector('.mb-sum');

        overlay.querySelector('.mb-close').addEventListener('click', close);
        overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && overlay.classList.contains('open')) close();
        });
    }

    function render() {
        var months = groupByMonth(readRecords());
        gridEl.innerHTML = '';
        sumEl.innerHTML = '';

        if (!months.length) {
            gridEl.innerHTML = '<div class="mb-empty">هنوز درصدی ثبت نشده است.<br>پس از ثبت اولین درصد، خلاصهٔ هر ماه اینجا ساخته می‌شود.</div>';
            return;
        }

        var totalPos = 0, totalNeg = 0;
        months.forEach(function (m) { totalPos += m.pos; totalNeg += m.neg; });
        sumEl.innerHTML =
            '<span class="mb-chip">' + fa(months.length) + ' ماه دارای داده</span>' +
            '<span class="mb-chip">🟢 ' + fa(totalPos) + ' روز مثبت</span>' +
            '<span class="mb-chip">🔴 ' + fa(totalNeg) + ' روز منفی</span>';

        months.forEach(function (m) {
            var cls = m.total > 0 ? 'up' : m.total < 0 ? 'down' : 'flat';
            var sign = m.total > 0 ? '+' : '';
            var item = document.createElement('div');
            item.className = 'mb-item';
            item.innerHTML =
                '<div class="mb-bubble">' +
                    '<div class="mb-m">' + m.month + '</div>' +
                    '<div class="mb-y">' + m.year + '</div>' +
                    '<div class="mb-n">' + fa(m.pos + m.neg + m.zero) + ' ثبت</div>' +
                '</div>' +
                '<div class="mb-total ' + cls + '" dir="ltr">' + sign + m.total.toFixed(2) + '%</div>' +
                '<div class="mb-cnt"><span>🟢 ' + fa(m.pos) + '</span><span>🔴 ' + fa(m.neg) + '</span></div>';
            gridEl.appendChild(item);
        });
    }

    function open() {
        lastFocus = document.activeElement;
        render();
        overlay.classList.add('open');
        var closeBtn = overlay.querySelector('.mb-close');
        if (closeBtn) closeBtn.focus();
    }

    function close() {
        overlay.classList.remove('open');
        if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    function mount() {
        injectStyles();
        buildModal();
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mb-fab';
        btn.setAttribute('aria-label', 'خلاصهٔ ماهانهٔ درصدها');
        btn.setAttribute('title', 'خلاصهٔ ماهانه');
        btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" ' +
            'stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
            '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>' +
            '<circle cx="8.6" cy="14.4" r="1.15" fill="currentColor" stroke="none"/>' +
            '<circle cx="12.4" cy="14.4" r="1.15" fill="currentColor" stroke="none"/>' +
            '<circle cx="16.2" cy="14.4" r="1.15" fill="currentColor" stroke="none"/></svg>';
        btn.addEventListener('click', open);
        document.body.appendChild(btn);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mount);
    } else {
        mount();
    }

    window.EmaratMonthlyBubbles = { open: open, close: close, _internal: { readRecords: readRecords, groupByMonth: groupByMonth, normalizeTs: normalizeTs } };
})();
