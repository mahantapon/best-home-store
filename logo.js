// โลโก้คลังสินค้า best home
// ตัวโลโก้ (สองชิ้นสีเหลือง) ถอดพิกัดจาก Brand Book "Main Logo 01" ตรงสัดส่วนและสี #FFD23D — ห้ามแก้รูปทรง/สี/ใส่เงา
// กิมมิก = กล่องพัสดุในช่องประตู จำนวนกล่องเพิ่มตามของในตะกร้า (1–3 กล่อง)
(function (root) {
  'use strict';
  const YELLOW = '#FFD23D';
  const LEFT = '172,0 354,139 171,301 171,723 0,613 0,172';
  const RIGHT = '411,180 609,330 609,770 437,897 437,460 269,309';
  const K = 0.66; // ความชันให้เข้ากับฐานของโลโก้
  const COL = { top: '#EDBE9E', left: '#D27D52', right: '#B9683F', tape: '#F5F3EF' };
  const pts = (a) => a.map((p) => p.map((n) => Math.round(n * 10) / 10).join(',')).join(' ');
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  // กล่องมุมเฉียง: cx = กึ่งกลาง, by = มุมหน้าล่าง, w = ครึ่งความกว้าง, h = ความสูง
  function box(cx, by, w, h, cls) {
    const d = w * K;
    const F = [cx, by - h], R = [cx + w, by - h - d], B = [cx, by - h - 2 * d], L = [cx - w, by - h - d];
    const down = (p, k) => [p[0], p[1] + k];
    const a = mix(F, R, 0.38), b = mix(F, R, 0.62);
    return `<g class="bx ${cls || ''}"><polygon fill="${COL.top}" points="${pts([F, R, B, L])}"/><polygon fill="${COL.left}" points="${pts([L, F, down(F, h), down(L, h)])}"/><polygon fill="${COL.right}" points="${pts([F, R, down(R, h), down(F, h)])}"/><polygon fill="${COL.tape}" points="${pts([mix(L, B, 0.38), mix(L, B, 0.62), b, down(b, h * 0.34), down(a, h * 0.34), a])}"/></g>`;
  }
  const mark = () => `<g fill="${YELLOW}"><polygon points="${LEFT}"/><polygon points="${RIGHT}"/></g>`;

  // กล่องในช่องประตู เรียงจากล่างขึ้นบน
  const SIZES = [[304, 106, 120], [297, 86, 100], [311, 64, 80]]; // [กึ่งกลาง, ครึ่งกว้าง, สูง] ไล่เล็กลงให้เห็นเป็นใบ ๆ
  function stack(n, dropFrom) {
    let s = '', floor = 868 - SIZES[0][1] * K;
    for (let i = 0; i < Math.max(1, Math.min(3, n)); i++) {
      const [cx, w, h] = SIZES[i];
      s += box(cx, floor + w * K, w, h, dropFrom != null && i >= dropFrom ? 'drop' : '');
      floor -= h; // กึ่งกลางฝากล่องใบนี้ = พื้นของใบถัดไป
    }
    return s;
  }

  // โลโก้ปกติ
  function logo(n, dropFrom) {
    return `<svg class="bh-logo" viewBox="0 0 609 897" aria-hidden="true">${mark()}${stack(n, dropFrom)}</svg>`;
  }

  // ภาพประกอบหน้าแรก: โลโก้เป็นประตูโกดัง มีลังของวางข้าง ๆ
  function scene(animate) {
    const pipe = (x, y, h) => `<rect x="${x}" y="${y}" width="34" height="${h}" fill="#4AA3E0"/><ellipse cx="${x + 17}" cy="${y}" rx="17" ry="8" fill="#8CC8EF"/><ellipse cx="${x + 17}" cy="${y}" rx="10" ry="4.5" fill="#2C7DB8"/>`;
    // ลังเปิดฝา มีท่อโผล่
    const cx = 930, by = 890, w = 112, h = 108, d = w * K;
    const F = [cx, by - h], R = [cx + w, by - h - d], B = [cx, by - h - 2 * d], L = [cx - w, by - h - d];
    const open = `<g><polygon fill="#9A5532" points="${pts([F, R, B, L])}"/>${pipe(913, 540, 236)}${pipe(868, 606, 190)}${pipe(958, 628, 170)}
      <polygon fill="${COL.left}" points="${pts([L, F, [F[0], by], [L[0], by - d]])}"/><polygon fill="${COL.right}" points="${pts([F, R, [R[0], by - d], [F[0], by]])}"/>
      <polygon fill="${COL.top}" points="${pts([L, F, [F[0] - 40, F[1] + 34], [L[0] - 40, L[1] + 34]])}"/><polygon fill="#DDA27C" points="${pts([F, R, [R[0] + 38, R[1] + 32], [F[0] + 38, F[1] + 32]])}"/></g>`;
    return `<svg class="bh-scene" viewBox="0 0 1085 905" aria-hidden="true"><g transform="translate(150 0)">${mark()}${stack(3, animate ? 0 : null)}</g>${box(92, 880, 86, 92)}${open}</svg>`;
  }

  const api = { logo, scene, mark, stack, box };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BH_LOGO = api;
})(typeof window !== 'undefined' ? window : globalThis);
