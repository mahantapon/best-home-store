// ราวแขวนเครื่องมือช่าง — หนึ่งชิ้นต่อหนึ่งหมวดวัสดุ แกว่งได้จริงแบบลูกตุ้ม (เมาส์ปัด / ลากแล้วปล่อย)
(function (root) {
  'use strict';
  const C = { navy: '#2C3E50', navy2: '#47586B', steel: '#D5DCE4', steel2: '#AEBAC6', wood: '#E3B98A', yellow: '#FFD23D', blue: '#4C9FE0', coral: '#E88D6D' };
  let uid = 0;
  // แรเงาครึ่งขวาให้ทุกชิ้นเหมือนกัน
  const half = (d, fill, x = 60, extra = '') => {
    const id = 'tw' + (++uid);
    return `<clipPath id="${id}"><path d="${d}" clip-rule="evenodd"/></clipPath><path d="${d}" fill="${fill}" fill-rule="evenodd" ${extra}/><rect x="${x}" y="0" width="120" height="220" fill="#1d2c3b" opacity=".11" clip-path="url(#${id})"/>`;
  };
  const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const HOLE = 'M66 14a6 6 0 1 0-12 0a6 6 0 1 0 12 0Z';

  // ทุกชิ้นวาดในกรอบ 120×210 แขวนที่จุด (60,12)
  const ART = {
    // ประแจ
    drop: () => half('M60 2a22 22 0 0 1 12 40.500L70 134a34 34 0 0 1 15 56L78 163L60 154L42 163L35 190a34 34 0 0 1 15-56L48 42.500A22 22 0 0 1 60 2Z' + 'M71 22a11 11 0 1 0-22 0a11 11 0 1 0 22 0Z', C.blue),
    // หลอดไฟ
    bolt: () => `<circle class="glow" cx="60" cy="150" r="56" fill="${C.yellow}"/>${line('M60 12V84', C.navy, 3.5)}${half('M60 104C60 104 73 104 73 112C74 124 94 130 94 152A34 34 0 0 1 26 152C26 130 46 124 47 112C47 104 60 104 60 104Z', C.yellow)}${line('M50 148L56 156L64 148L70 156', '#C98A00', 3)}${half('M50 78H70A6 6 0 0 1 76 84V112H44V84A6 6 0 0 1 50 78Z', C.navy)}<path d="M36 148a24 24 0 0 1 9-16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>`,
    // ลูกกลิ้งทาสี
    roller: () => `${line('M60 74V100H107V142H98', C.steel2, 6)}${half('M60 2A11 11 0 0 1 71 13V70A8 8 0 0 1 63 78H57A8 8 0 0 1 49 70V13A11 11 0 0 1 60 2Z' + HOLE, C.navy)}${half('M22 122H92A8 8 0 0 1 100 130V156A8 8 0 0 1 92 164H86V178A6 6 0 0 1 74 178V164H46V190A6.500 6.500 0 0 1 33 190V164H22A8 8 0 0 1 14 156V130A8 8 0 0 1 22 122Z', C.coral)}<rect x="22" y="130" width="52" height="5" rx="2.500" fill="#fff" opacity=".4"/>`,
    // เกรียงก่อ
    brick: () => `${line('M60 70V100', C.steel2, 8)}${half('M60 2C69 2 73 8 72 18L70 62A6 6 0 0 1 64 68H56A6 6 0 0 1 50 62L48 18C47 8 51 2 60 2Z' + HOLE, C.wood)}<rect x="51" y="62" width="18" height="10" rx="3" fill="${C.navy}"/>${half('M60 92L96 113A7 7 0 0 1 99 122L66 200A6.500 6.500 0 0 1 54 200L21 122A7 7 0 0 1 24 113Z', C.steel)}`,
    // คานเหล็กแขวนสลิง
    beam: () => `${line('M60 12L24 96M60 12L96 96', C.yellow, 5)}<path d="M12 104H108V140H12Z" fill="${C.navy2}"/><g fill="#fff" opacity=".9"><circle cx="30" cy="122" r="5"/><circle cx="50" cy="122" r="5"/><circle cx="70" cy="122" r="5"/><circle cx="90" cy="122" r="5"/></g><rect x="6" y="94" width="108" height="13" rx="3" fill="${C.navy}"/><rect x="6" y="137" width="108" height="13" rx="3" fill="${C.navy}"/>`,
    // เลื่อยลันดา
    door: () => {
      let teeth = 'M88 58L70 200H46L38 194';
      for (let y = 194; y > 66; y -= 8) teeth += `L31 ${y - 4}L38 ${y - 8}`;
      return `${half(teeth + 'V58Z', C.steel, 62)}${half('M46 2H76A18 18 0 0 1 94 20V58A12 12 0 0 1 82 70H42A12 12 0 0 1 30 58V18A16 16 0 0 1 46 2Z' + 'M56 9H68A9 9 0 0 1 77 18V38A9 9 0 0 1 68 47H56A9 9 0 0 1 47 38V18A9 9 0 0 1 56 9Z', C.wood, 62)}<circle cx="46" cy="59" r="3.500" fill="${C.navy}"/><circle cx="78" cy="59" r="3.500" fill="${C.navy}"/>`;
    },
    // ค้อนหงอน
    screw: () => `${half('M52 60H68V160H52Z', C.wood)}${half('M60 2A12 12 0 0 1 72 14V80A8 8 0 0 1 64 88H56A8 8 0 0 1 48 80V14A12 12 0 0 1 60 2Z' + HOLE, C.navy)}${line('M54 40H66M54 50H66M54 60H66', '#fff', 2.500).replace('/>', ' opacity=".35"/>')}<path d="M34 144H74C92 144 104 152 110 172C98 164 88 164 78 168H34Z" fill="${C.steel2}"/><rect x="12" y="136" width="24" height="40" rx="5" fill="${C.navy2}"/>`,
    // หมวกนิรภัย
    tools: () => `${line('M60 12L30 118M60 12L90 118', C.navy, 3.5)}${half('M18 140C18 108 36 90 60 90C84 90 102 108 102 140Z', C.yellow)}<path d="M52 91.500C52 86 54 84 60 84C66 84 68 86 68 91.500V126H52Z" fill="#F0BC1C"/><path d="M12 138H108A6 6 0 0 1 108 150H12A6 6 0 0 1 12 138Z" fill="#F0BC1C"/>`,
  };
  const art = (key) => `<svg class="tw-art" viewBox="0 0 120 210" aria-hidden="true"><g class="sw">${(ART[key] || ART.tools)()}</g><circle cx="60" cy="12" r="4.500" fill="${C.navy}"/></svg>`;

  // ---------- ลูกตุ้ม ----------
  const state = {}; // จำมุมไว้ข้ามการวาดหน้าใหม่ จะได้ไม่กระตุก
  let alive = 0, entered = false;
  function mount(wall) {
    if (!wall) return;
    const me = ++alive;
    const calm = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const T = [...wall.querySelectorAll('[data-tool]')].map((el, i) => {
      const k = el.dataset.tool;
      const s = state[k] || (state[k] = { a: 0, v: 0 });
      if (!entered && !calm) { s.a = 0.4 - i * 0.025; s.v = 0; }
      return { el, g: el.querySelector('.sw'), s, w: 4.7 + i * 0.05, held: null, moved: false };
    });
    entered = true;
    const draw = (t) => { t.g.style.transform = `rotate(${t.s.a.toFixed(4)}rad)`; };
    T.forEach(draw);

    let raf = 0, last = 0;
    function step(now) {
      raf = 0;
      if (me !== alive || !wall.isConnected) return;
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016); last = now;
      let busy = false;
      for (const t of T) {
        if (t.held) { busy = true; continue; }
        t.s.v += (-t.w * t.w * Math.sin(t.s.a) - 0.95 * t.s.v) * dt;
        t.s.a += t.s.v * dt;
        if (Math.abs(t.s.a) + Math.abs(t.s.v) > 0.004) busy = true; else { t.s.a = 0; t.s.v = 0; }
        draw(t);
      }
      if (busy) raf = requestAnimationFrame(step);
    }
    const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    wake();

    // ลมพัดเบา ๆ ไล่จากซ้ายไปขวา
    if (!calm) {
      const breeze = setInterval(() => {
        if (me !== alive || !wall.isConnected) return clearInterval(breeze);
        const r = wall.getBoundingClientRect();
        if (document.hidden || r.bottom < 0 || r.top > innerHeight) return;
        T.forEach((t, i) => setTimeout(() => { if (!t.held) { t.s.v += 0.42; wake(); } }, i * 110));
      }, 5200);
    }

    // เมาส์ปัดผ่าน
    wall.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || calm || T.some((t) => t.held)) return;
      const t = T.find((x) => x.el === e.target.closest('[data-tool]'));
      if (!t) return;
      t.s.v = Math.max(-3.2, Math.min(3.2, t.s.v - e.movementX * 0.035)); wake();
    });
    // ลากแล้วปล่อย
    for (const t of T) {
      const angle = (e) => { const r = t.el.querySelector('svg').getBoundingClientRect(); return Math.atan2(-(e.clientX - r.left - r.width / 2), Math.max(24, e.clientY - r.top)); };
      t.el.addEventListener('dragstart', (e) => e.preventDefault());
      t.el.addEventListener('pointerdown', (e) => { if (e.button) return; t.moved = false; t.down = { x: e.clientX, off: t.s.a - angle(e) }; });
      t.el.addEventListener('pointermove', (e) => {
        if (!t.down) return;
        if (!t.held) { if (Math.abs(e.clientX - t.down.x) < 7) return; t.held = { t: e.timeStamp }; t.moved = true; t.el.setPointerCapture(e.pointerId); t.el.classList.add('held'); wake(); }
        const a = Math.max(-1.15, Math.min(1.15, angle(e) + t.down.off)), dt = Math.max(8, e.timeStamp - t.held.t) / 1000;
        t.s.v = Math.max(-7, Math.min(7, (a - t.s.a) / dt)); t.s.a = a; t.held.t = e.timeStamp; draw(t);
      });
      const up = () => { t.down = null; if (t.held) { t.held = null; t.el.classList.remove('held'); wake(); } };
      t.el.addEventListener('pointerup', up); t.el.addEventListener('pointercancel', up);
      t.el.addEventListener('pointerleave', () => { if (!t.held) t.down = null; });
      t.el.addEventListener('click', (e) => { if (t.moved) { e.preventDefault(); e.stopPropagation(); t.moved = false; } });
    }
  }
  root.BH_TOOLS = { art, mount };
})(window);
