// โลโก้คลังสินค้า best home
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
  const logo = (spin) => `<svg class="bh-logo ${spin ? 'spin' : ''}" viewBox="0 0 609 897" aria-hidden="true">${mark()}${nut()}</svg>`;

  const api = { logo, mark, nut };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BH_LOGO = api;
})(typeof window !== 'undefined' ? window : globalThis);
