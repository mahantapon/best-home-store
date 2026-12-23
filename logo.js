// โลโก้คลังสินค้า best home (logo3d = ตัวที่ใช้บนเว็บ, mark/nut = แบบแบนสำหรับ icon.svg)
// ตัวโลโก้ (สองชิ้นสีเหลือง) ถอดพิกัดจาก Brand Book "Main Logo 01" ตรงสัดส่วนและสี #FFD23D — ห้ามแก้รูปทรง/สี/ใส่เงา
// กิมมิก = หัวน็อตที่พอดีกับช่องใต้หลังคา มองเป็นบ้านก็ได้ เป็นปากประแจก็ได้ — หมุนทีละ 60° (วนต่อกันสนิทเพราะเป็นหกเหลี่ยม)
(function (root) {
  'use strict';
  const YELLOW = '#FFD23D', NAVY = '#2C3E50';
  const LEFT = '172,0 354,139 171,301 171,723 0,613 0,172';
  const RIGHT = '411,180 609,330 609,770 437,897 437,460 269,309';
  const mark = () => `<g fill="${YELLOW}"><polygon points="${LEFT}"/><polygon points="${RIGHT}"/></g>`;

  // cx, cy = กึ่งกลางช่องระหว่างขาสองข้าง (171–437)
  function nut(color = NAVY) {
    const cx = 304, cy = 612, r = 110, hole = 54;
    const p = Array.from({ length: 6 }, (_, i) => {
      const a = Math.PI / 6 + (i * Math.PI) / 3;
      return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    });
    return `<path class="nut" fill="${color}" stroke="${color}" stroke-width="22" stroke-linejoin="round" fill-rule="evenodd" d="M${p.join('L')}ZM${cx + hole} ${cy}a${hole} ${hole} 0 1 0 ${-2 * hole} 0a${hole} ${hole} 0 1 0 ${2 * hole} 0Z"/>`;
  }

  // โลโก้ 3 มิติ: รูปซ้อนกันทีละชั้น (เรนเดอร์จาก tools/logo3d.py) ค้อนเคาะ น็อตหมุน หมวกขยับ — จังหวะอยู่ใน styles.css
  const V = '?v=2', img = (k) => `<img class="l-${k}" src="images/logo/${k}.webp${V}" alt="" draggable="false">`;
  const logo3d = () => `<span class="logo3d" aria-hidden="true">${['ticks', 'hammer', 'box', 'hat', 'cord', 'mark'].map(img).join('')}<i class="l-nut"></i></span>`;
  // เล่นท่าเคาะค้อนทันที (ตอนใส่ของในตะกร้า / เอาเมาส์ชี้) = เลื่อนทุกชั้นไปช่วงเริ่มเคาะพร้อมกัน
  function cheer(el) {
    if (el && el.getAnimations) for (const a of el.getAnimations({ subtree: true })) a.currentTime = 480;
  }

  const api = { logo3d, cheer, mark, nut };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BH_LOGO = api;
})(typeof window !== 'undefined' ? window : globalThis);
