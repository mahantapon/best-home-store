/**
 * คลังสินค้า best home — หลังบ้านบน Google Sheet
 *
 * วิธีติดตั้ง (ทำครั้งเดียว ดู README.md):
 *   1) สร้าง Google Sheet ใหม่ → ส่วนขยาย → Apps Script → วางไฟล์นี้ทั้งไฟล์ → บันทึก
 *   2) (ไม่บังคับ) ตั้งรหัสทีม: การตั้งค่าโปรเจกต์ → คุณสมบัติสคริปต์ → เพิ่ม TEAM_PIN
 *   3) ทำให้ใช้งานได้ → การทำให้ใช้งานได้รายการใหม่ → เว็บแอป
 *        เรียกใช้ในฐานะ: ฉัน · ผู้ที่มีสิทธิ์เข้าถึง: ทุกคน
 *   4) คัดลอก URL ที่ลงท้าย /exec ไปใส่ใน config.js ของเว็บ
 *   แก้โค้ดภายหลัง: ทำให้ใช้งานได้ → จัดการ → แก้ไข (ดินสอ) → เวอร์ชันใหม่ (URL เดิม)
 *
 * แท็บ "คลัง"   = ยอดคงเหลือ (แก้ชื่อ/หน่วย/จุดเตือน/หมวดในชีตได้ แต่ห้ามแก้คอลัมน์รหัส)
 * แท็บ "ใบเบิก" = ใบสั่งของจากหน้างาน (รอจัด → จ่ายครบ/จ่ายบางส่วน/ยกเลิก)
 * แท็บ "ประวัติ" = ทุกการตัดสต็อก/รับเข้า/ปรับยอด (อย่าลบแถว)
 */

var SHEET_ITEMS = 'คลัง';
var SHEET_LOG = 'ประวัติ';
var SHEET_ORDERS = 'ใบเบิก';
var HEAD_ITEMS = ['รหัส', 'หมวด', 'รายการ', 'ขนาด', 'คงเหลือ', 'หน่วย', 'เตือนเมื่อเหลือ', 'สถานที่เก็บ', 'อัปเดตล่าสุด', 'หมวดวัสดุ'];
var HEAD_LOG = ['เวลา', 'ประเภท', 'รหัส', 'รายการ', 'จำนวน', 'คงเหลือหลังทำ', 'ผู้ทำรายการ', 'ไซต์งาน', 'หมายเหตุ'];
var HEAD_ORDERS = ['เลขที่', 'เวลาสั่ง', 'ผู้สั่ง', 'ไซต์งาน', 'ต้องการใช้', 'หมายเหตุ', 'สถานะ', 'รายการ', 'จำนวนชิ้น', 'ผู้จ่าย/ผู้ยกเลิก', 'เวลาจ่าย', 'ข้อมูลรายการ (ห้ามแก้)', 'ข้อมูลที่จ่ายจริง (ห้ามแก้)'];
var KIND_TH = { out: 'เบิกออก', in: 'รับเข้า', adjust: 'ปรับยอด', new: 'เพิ่มรายการ' };
var KIND_EN = { 'เบิกออก': 'out', 'รับเข้า': 'in', 'ปรับยอด': 'adjust', 'เพิ่มรายการ': 'new' };
var ST_TH = { pending: 'รอจัด', done: 'จ่ายครบ', partial: 'จ่ายบางส่วน', cancel: 'ยกเลิก' };
var ST_EN = { 'รอจัด': 'pending', 'จ่ายครบ': 'done', 'จ่ายบางส่วน': 'partial', 'ยกเลิก': 'cancel' };
var LOG_LIMIT = 400;
var ORDER_LIMIT = 300;
var DEFAULT_DEPT = 'ประปา';

// ---- SEED START (สร้างจาก data/seed.json ด้วย tools/build-seed.mjs) ----
var SEED = [
  {
    "id": "P01",
    "dept": "ประปา",
    "cat": "ข้องอ 90°",
    "name": "ข้องอ 90° เกลียวในทองเหลือง",
    "size": "1/2\"",
    "qty": 1,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P01.jpg"
  },
  {
    "id": "P02",
    "dept": "ประปา",
    "cat": "ข้องอ 90°",
    "name": "ข้องอ 90° เกลียวใน",
    "size": "1/2\"",
    "qty": 5,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P02.jpg"
  },
  {
    "id": "P03",
    "dept": "ประปา",
    "cat": "ข้องอ 90°",
    "name": "ข้องอ 90°",
    "size": "3/4\"",
    "qty": 2,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P03.jpg"
  },
  {
    "id": "P04",
    "dept": "ประปา",
    "cat": "ข้องอ 90°",
    "name": "ข้องอ 90°",
    "size": "1/2\"",
    "qty": 9,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P04.jpg"
  },
  {
    "id": "P05",
    "dept": "ประปา",
    "cat": "ข้องอ 90°",
    "name": "ข้องอ 90°",
    "size": "1\"",
    "qty": 2,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P05.jpg"
  },
  {
    "id": "P06",
    "dept": "ประปา",
    "cat": "ข้องอ 90°",
    "name": "ข้องอ 90°",
    "size": "1-1/2\"",
    "qty": 5,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P06.jpg"
  },
  {
    "id": "P07",
    "dept": "ประปา",
    "cat": "ข้องอ 90°",
    "name": "ข้องอ 90°",
    "size": "1-1/4\"",
    "qty": 3,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P07.jpg"
  },
  {
    "id": "P08",
    "dept": "ประปา",
    "cat": "ข้องอ 90°",
    "name": "ข้องอ 90°",
    "size": "2\"",
    "qty": 2,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P08.jpg"
  },
  {
    "id": "P09",
    "dept": "ประปา",
    "cat": "ข้องอ 90°",
    "name": "ข้องอ 90°",
    "size": "3\"",
    "qty": 2,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P09.jpg"
  },
  {
    "id": "P10",
    "dept": "ประปา",
    "cat": "ข้องอ 45°",
    "name": "ข้องอ 45°",
    "size": "1/2\"",
    "qty": 3,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P10.jpg"
  },
  {
    "id": "P11",
    "dept": "ประปา",
    "cat": "ข้องอ 45°",
    "name": "ข้องอ 45°",
    "size": "3/4\"",
    "qty": 1,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P11.jpg"
  },
  {
    "id": "P12",
    "dept": "ประปา",
    "cat": "ข้องอ 45°",
    "name": "ข้องอ 45°",
    "size": "1-1/2\"",
    "qty": 3,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P12.jpg"
  },
  {
    "id": "P13",
    "dept": "ประปา",
    "cat": "ข้องอ 45°",
    "name": "ข้องอ 45°",
    "size": "2\"",
    "qty": 2,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P13.jpg"
  },
  {
    "id": "P14",
    "dept": "ประปา",
    "cat": "ข้องอ 45°",
    "name": "ข้องอ 45°",
    "size": "3\"",
    "qty": 2,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P14.jpg"
  },
  {
    "id": "P15",
    "dept": "ประปา",
    "cat": "สามทาง",
    "name": "สามทาง",
    "size": "1/2\"",
    "qty": 5,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P15.jpg"
  },
  {
    "id": "P16",
    "dept": "ประปา",
    "cat": "สามทาง",
    "name": "สามทาง",
    "size": "3/4\"",
    "qty": 4,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P16.jpg"
  },
  {
    "id": "P17",
    "dept": "ประปา",
    "cat": "สามทาง",
    "name": "สามทาง",
    "size": "1\"",
    "qty": 2,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P17.jpg"
  },
  {
    "id": "P18",
    "dept": "ประปา",
    "cat": "สามทาง",
    "name": "สามทาง",
    "size": "1-1/2\"",
    "qty": 2,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P18.jpg"
  },
  {
    "id": "P19",
    "dept": "ประปา",
    "cat": "สามทาง",
    "name": "สามทาง",
    "size": "2\"",
    "qty": 2,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P19.jpg"
  },
  {
    "id": "P20",
    "dept": "ประปา",
    "cat": "สามทาง",
    "name": "สามทาง",
    "size": "4\"",
    "qty": 1,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P20.jpg"
  },
  {
    "id": "P21",
    "dept": "ประปา",
    "cat": "สามทาง",
    "name": "สามทางลด",
    "size": "1\" ลด 3/4\"",
    "qty": 1,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P21.jpg"
  },
  {
    "id": "P22",
    "dept": "ประปา",
    "cat": "สามทาง",
    "name": "สามทางลด",
    "size": "2\" ลด 1\"",
    "qty": 1,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P22.jpg"
  },
  {
    "id": "P23",
    "dept": "ประปา",
    "cat": "สามทาง",
    "name": "สามทางลด",
    "size": "4\" ลด 2\"",
    "qty": 1,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P23.jpg"
  },
  {
    "id": "P24",
    "dept": "ประปา",
    "cat": "สามทาง",
    "name": "สามทาง Y",
    "size": "2\"",
    "qty": 3,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P24.jpg"
  },
  {
    "id": "P25",
    "dept": "ประปา",
    "cat": "สามทาง",
    "name": "สามทาง Y",
    "size": "4\"",
    "qty": 1,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P25.jpg"
  },
  {
    "id": "P26",
    "dept": "ประปา",
    "cat": "ต่อตรง",
    "name": "ต่อตรง",
    "size": "1/2\"",
    "qty": 15,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P26.jpg"
  },
  {
    "id": "P27",
    "dept": "ประปา",
    "cat": "ต่อตรง",
    "name": "ต่อตรง",
    "size": "3/4\"",
    "qty": 10,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P27.jpg"
  },
  {
    "id": "P28",
    "dept": "ประปา",
    "cat": "ต่อตรง",
    "name": "ต่อตรง",
    "size": "1\"",
    "qty": 2,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P28.jpg"
  },
  {
    "id": "P29",
    "dept": "ประปา",
    "cat": "ต่อตรง",
    "name": "ต่อตรง",
    "size": "1-1/2\"",
    "qty": 7,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P29.jpg"
  },
  {
    "id": "P30",
    "dept": "ประปา",
    "cat": "ต่อตรง",
    "name": "ต่อตรง",
    "size": "4\"",
    "qty": 2,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P30.jpg"
  },
  {
    "id": "P31",
    "dept": "ประปา",
    "cat": "ต่อตรง",
    "name": "ข้อต่อตรงลด",
    "size": "2\" ลด 1-1/2\"",
    "qty": 1,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P31.jpg"
  },
  {
    "id": "P32",
    "dept": "ประปา",
    "cat": "ต่อตรง",
    "name": "ต่อตรงเกลียวนอก",
    "size": "3/4\"",
    "qty": 2,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P32.jpg"
  },
  {
    "id": "P33",
    "dept": "ประปา",
    "cat": "ข้อลด",
    "name": "ข้อลด",
    "size": "1\" ลด 3/4\"",
    "qty": 3,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P33.jpg"
  },
  {
    "id": "P34",
    "dept": "ประปา",
    "cat": "ข้อลด",
    "name": "ข้อลด",
    "size": "3/4\" ลด 1/2\"",
    "qty": 2,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P34.jpg"
  },
  {
    "id": "P35",
    "dept": "ประปา",
    "cat": "ข้อลด",
    "name": "ข้อลด",
    "size": "3\" ลด 1-1/2\"",
    "qty": 1,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P35.jpg"
  },
  {
    "id": "P36",
    "dept": "ประปา",
    "cat": "แคลมป์ & กิ๊บ",
    "name": "แคลมป์รัดท่อ",
    "size": "1\"",
    "qty": 3,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P36.jpg"
  },
  {
    "id": "P37",
    "dept": "ประปา",
    "cat": "แคลมป์ & กิ๊บ",
    "name": "แคลมป์รัดท่อ SCG",
    "size": "2\"",
    "qty": 1,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P37.jpg"
  },
  {
    "id": "P38",
    "dept": "ประปา",
    "cat": "ฝาครอบ",
    "name": "ฝาครอบ",
    "size": "1\"",
    "qty": 1,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P38.jpg"
  },
  {
    "id": "P39",
    "dept": "ประปา",
    "cat": "ฝาครอบ",
    "name": "ฝาครอบ",
    "size": "1-1/2\"",
    "qty": 1,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P39.jpg"
  },
  {
    "id": "P40",
    "dept": "ประปา",
    "cat": "ฝาครอบ",
    "name": "ฝาครอบ",
    "size": "3\"",
    "qty": 2,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P40.jpg"
  },
  {
    "id": "P41",
    "dept": "ประปา",
    "cat": "ข้อลด",
    "name": "ข้อต่อลดเหลี่ยม",
    "size": "1\" ลด 3/4\"",
    "qty": 2,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P41.jpg"
  },
  {
    "id": "P42",
    "dept": "ประปา",
    "cat": "แคลมป์ & กิ๊บ",
    "name": "กิ๊บก้ามปู",
    "size": "1/2\"",
    "qty": 2,
    "unit": "ชิ้น",
    "min": 1,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P42.jpg"
  },
  {
    "id": "P43",
    "dept": "สีและเคมีภัณฑ์",
    "cat": "น้ำยา",
    "name": "น้ำยาลอกวอลเปเปอร์ HG",
    "size": "500 ml",
    "qty": 6,
    "unit": "ขวด",
    "min": 0,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P43.jpg"
  },
  {
    "id": "P44",
    "dept": "สีและเคมีภัณฑ์",
    "cat": "กระดาษทราย",
    "name": "กระดาษทราย ตราปลาฉลาม",
    "size": "เบอร์ 0",
    "qty": 9,
    "unit": "แผ่น",
    "min": 0,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P44.jpg"
  },
  {
    "id": "P45",
    "dept": "ไม้ ประตู หน้าต่าง",
    "cat": "วงกบ",
    "name": "วงกบประตู UPVC Subframe 4\" สีขาว 3 ขา Siam Plastwood (ตัดผิดจากไซต์ราชเทวี)",
    "size": "70 × 190 ซม.",
    "qty": 1,
    "unit": "ชุด",
    "min": 0,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P45.jpg"
  },
  {
    "id": "P46",
    "dept": "ไม้ ประตู หน้าต่าง",
    "cat": "กลอน",
    "name": "กลอน HAFELE 489.71.333",
    "size": "295 มม.",
    "qty": 3,
    "unit": "ชุด",
    "min": 0,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P46.jpg"
  },
  {
    "id": "P47",
    "dept": "ไม้ ประตู หน้าต่าง",
    "cat": "มือจับ",
    "name": "มือจับหน้าต่าง HAFELE 481.11.022",
    "size": "120 มม.",
    "qty": 3,
    "unit": "ชุด",
    "min": 0,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P47.jpg"
  },
  {
    "id": "P48",
    "dept": "ไม้ ประตู หน้าต่าง",
    "cat": "ขอสับ & ขอค้ำ",
    "name": "ขอค้ำประตู HAFELE 489.15.001",
    "size": "107 × 63 มม.",
    "qty": 6,
    "unit": "ชุด",
    "min": 0,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P48.jpg"
  },
  {
    "id": "P49",
    "dept": "ไม้ ประตู หน้าต่าง",
    "cat": "ขอสับ & ขอค้ำ",
    "name": "ขอสับหน้าต่าง HAFELE 489.71.812",
    "size": "6\"",
    "qty": 2,
    "unit": "ชุด",
    "min": 0,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P49.jpg"
  },
  {
    "id": "P50",
    "dept": "ไม้ ประตู หน้าต่าง",
    "cat": "มือจับ",
    "name": "มือจับฝังบานเลื่อน HAFELE สแตนเลส 304 ด้าน (ระยะเจาะ 95 มม.)",
    "size": "45 × 140 มม.",
    "qty": 4,
    "unit": "ตัว",
    "min": 0,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P50.jpg"
  },
  {
    "id": "P51",
    "dept": "ไม้ ประตู หน้าต่าง",
    "cat": "จุดหมุนประตู",
    "name": "ฝาครอบจุดหมุนล่าง โช๊คฝังพื้น GEZE HAFELE",
    "size": "932.10.602",
    "qty": 1,
    "unit": "ชุด",
    "min": 0,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P51.jpg"
  },
  {
    "id": "P52",
    "dept": "ไม้ ประตู หน้าต่าง",
    "cat": "จุดหมุนประตู",
    "name": "แกนจุดหมุนล่าง โช๊คฝังพื้น GEZE HAFELE",
    "size": "932.10.270",
    "qty": 1,
    "unit": "ชุด",
    "min": 0,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P52.jpg"
  },
  {
    "id": "P53",
    "dept": "ไม้ ประตู หน้าต่าง",
    "cat": "จุดหมุนประตู",
    "name": "จุดหมุนบน ประตูบานสวิงเปิดสองทาง ไม่มีปีก GEZE HAFELE",
    "size": "932.10.410",
    "qty": 1,
    "unit": "ชุด",
    "min": 0,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P53.jpg"
  },
  {
    "id": "P54",
    "dept": "ไม้ ประตู หน้าต่าง",
    "cat": "จุดหมุนประตู",
    "name": "จุดหมุนล่าง ประตูบานสวิง GEZE HAFELE",
    "size": "932.10.601",
    "qty": 1,
    "unit": "ชุด",
    "min": 0,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P54.jpg"
  },
  {
    "id": "P55",
    "dept": "ไม้ ประตู หน้าต่าง",
    "cat": "กลอน",
    "name": "เบ้ารับกลอนฝังพื้น กันฝุ่น HAFELE",
    "size": "911.62.062",
    "qty": 2,
    "unit": "ตัว",
    "min": 0,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P55.jpg"
  },
  {
    "id": "P56",
    "dept": "ไม้ ประตู หน้าต่าง",
    "cat": "กลอน",
    "name": "กลอนฝังก้านโยก Startec HAFELE",
    "size": "911.62.330",
    "qty": 3,
    "unit": "ชุด",
    "min": 0,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P56.jpg"
  },
  {
    "id": "P57",
    "dept": "ไม้ ประตู หน้าต่าง",
    "cat": "กลอน",
    "name": "กลอนสแตนเลส HAFELE 911.62.688",
    "size": "24\"",
    "qty": 1,
    "unit": "ชุด",
    "min": 0,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P57.jpg"
  },
  {
    "id": "P58",
    "dept": "ไม้ ประตู หน้าต่าง",
    "cat": "กลอน",
    "name": "กลอนฝังก้านโยก สีดำ HAFELE 911.81.345",
    "size": "18\"",
    "qty": 1,
    "unit": "ชุด",
    "min": 0,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P58.jpg"
  },
  {
    "id": "P59",
    "dept": "ฮาร์ดแวร์ น็อต สกรู",
    "cat": "ฉากรับชั้น",
    "name": "ฉากรับชั้นเหล็ก สีขาว HAFELE 492.10.024",
    "size": "8 × 10\"",
    "qty": 2,
    "unit": "ตัว",
    "min": 0,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P59.jpg"
  },
  {
    "id": "P60",
    "dept": "ไม้ ประตู หน้าต่าง",
    "cat": "มือจับ",
    "name": "มือจับประตู/หน้าต่าง เหล็กชุบโครเมี่ยม",
    "size": "ประมาณ 6\"",
    "qty": 2,
    "unit": "ตัว",
    "min": 0,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P60.jpg"
  },
  {
    "id": "P61",
    "dept": "ไม้ ประตู หน้าต่าง",
    "cat": "ลูกบิด & ชุดล็อก",
    "name": "ลูกบิดประตูห้องน้ำ Yale",
    "size": "",
    "qty": 1,
    "unit": "ชุด",
    "min": 0,
    "loc": "Office ตลิ่งชัน",
    "img": "images/P61.jpg"
  },
  {
    "id": "P62",
    "dept": "ไม้ ประตู หน้าต่าง",
    "cat": "ลูกบิด & ชุดล็อก",
    "name": "ชุดมือจับสแตนเลส Solex (อุปกรณ์ไม่ครบชุด)",
    "size": "",
    "qty": 1,
    "unit": "ชุด",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P62.jpg"
  },
  {
    "id": "P63",
    "dept": "ไฟฟ้า",
    "cat": "ไฟเส้น LED",
    "name": "ไฟเส้น LED LUMINAR Tron 11 24V 3000K IP20 LAMP & LIGHT",
    "size": "5 เมตร",
    "qty": 9,
    "unit": "ชุด",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P63.jpg"
  },
  {
    "id": "P64",
    "dept": "ไฟฟ้า",
    "cat": "สวิตช์ & หน้ากาก",
    "name": "สวิตช์เซ็นเซอร์เปิด-ปิดไฟอัตโนมัติ NUOMI",
    "size": "",
    "qty": 4,
    "unit": "ชุด",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P64.jpg"
  },
  {
    "id": "P65",
    "dept": "ไฟฟ้า",
    "cat": "ไฟเส้น LED",
    "name": "หม้อแปลงสวิตชิ่ง สำหรับไฟ LED",
    "size": "60W / 12V",
    "qty": 7,
    "unit": "ชุด",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P65.jpg"
  },
  {
    "id": "P66",
    "dept": "ไฟฟ้า",
    "cat": "อุปกรณ์รางไฟ",
    "name": "คลิปล็อคโลหะ รางไฟ",
    "size": "PW-CLIP-004",
    "qty": 82,
    "unit": "ชิ้น",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P66.jpg"
  },
  {
    "id": "P67",
    "dept": "ไฟฟ้า",
    "cat": "อุปกรณ์รางไฟ",
    "name": "ฝาปิดหัว–ท้ายราง มีรูร้อยสาย เข้ามุม 90°",
    "size": "PW-ENDCAP-006",
    "qty": 18,
    "unit": "ชิ้น",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P67.jpg"
  },
  {
    "id": "P68",
    "dept": "ฮาร์ดแวร์ น็อต สกรู",
    "cat": "ดอกสว่าน",
    "name": "ดอกสว่านเจาะปูนโรตารี่ SDS-Plus MAITE",
    "size": "",
    "qty": 1,
    "unit": "ดอก",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P68.jpg"
  },
  {
    "id": "P69",
    "dept": "ฮาร์ดแวร์ น็อต สกรู",
    "cat": "พุก & สตัด",
    "name": "สตัดพุกเคมี เหล็กชุบซิงค์ขาว + น็อตหกเหลี่ยม",
    "size": "",
    "qty": 12,
    "unit": "ชุด",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P69.jpg"
  },
  {
    "id": "P70",
    "dept": "ไฟฟ้า",
    "cat": "กล่องพักสาย",
    "name": "กล่องพักสายไฟ สีดำ ZBU-B442",
    "size": "4 × 4\"",
    "qty": 7,
    "unit": "ชิ้น",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P70.jpg"
  },
  {
    "id": "P71",
    "dept": "ไฟฟ้า",
    "cat": "กล่องพักสาย",
    "name": "กล่องลอยขอบเหลี่ยม สีดำ NANO-403-1B",
    "size": "2 × 4\"",
    "qty": 1,
    "unit": "ชิ้น",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P71.jpg"
  },
  {
    "id": "P72",
    "dept": "ไฟฟ้า",
    "cat": "สวิตช์ & หน้ากาก",
    "name": "หน้ากาก Panasonic INITIO สีดำด้าน WEGN6803B",
    "size": "3 ช่อง",
    "qty": 2,
    "unit": "ชิ้น",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P72.jpg"
  },
  {
    "id": "P73",
    "dept": "ประปา",
    "cat": "วาล์ว",
    "name": "สต๊อปวาล์ว 1 ทาง KOHLER July สีเฟรนช์โกลด์",
    "size": "K-16086X-4-AF",
    "qty": 1,
    "unit": "ชิ้น",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P73.jpg"
  },
  {
    "id": "P74",
    "dept": "ไฟฟ้า",
    "cat": "โคมไฟ",
    "name": "โคมไฟกิ่งติดผนัง ทรงกระบอกสีทอง โป๊ะแท่งแก้วใส LAMP & LIGHT",
    "size": "",
    "qty": 1,
    "unit": "ชุด",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P74.jpg"
  },
  {
    "id": "P75",
    "dept": "ประปา",
    "cat": "วาล์ว",
    "name": "วาล์วเปิด-ปิดน้ำ 2 ทาง ทรงเหลี่ยม โครมเงา HAFELE",
    "size": "495.61.254",
    "qty": 1,
    "unit": "ชุด",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P75.jpg"
  },
  {
    "id": "P76",
    "dept": "ประปา",
    "cat": "วาล์ว",
    "name": "บอลวาล์ว PVC T.F. EXTRA TF-901",
    "size": "1/2\"",
    "qty": 1,
    "unit": "ชุด",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P76.jpg"
  },
  {
    "id": "P77",
    "dept": "ประปา",
    "cat": "วาล์ว",
    "name": "มินิบอลวาล์ว 3 ทาง (ผผผ.) SANWA BV 15 MINI",
    "size": "1/2\"",
    "qty": 3,
    "unit": "ชุด",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P77.jpg"
  },
  {
    "id": "P78",
    "dept": "ปูนและวัสดุก่อ",
    "cat": "ยาแนว",
    "name": "ยาแนวจระเข้ พรีเมี่ยม พลัส เงิน",
    "size": "สีครีมนม 0724",
    "qty": 12,
    "unit": "ถุง",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P78.jpg"
  },
  {
    "id": "P79",
    "dept": "ปูนและวัสดุก่อ",
    "cat": "ยาแนว",
    "name": "ยาแนวจระเข้ พรีเมี่ยม พลัส เงิน",
    "size": "สีขาวไข่มุก 0710",
    "qty": 14,
    "unit": "ถุง",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P79.jpg"
  },
  {
    "id": "P80",
    "dept": "ปูนและวัสดุก่อ",
    "cat": "ยาแนว",
    "name": "ยาแนวจระเข้ พรีเมี่ยม พลัส เงิน",
    "size": "สีเทาธรรมชาติ 0772",
    "qty": 4,
    "unit": "ถุง",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P80.jpg"
  },
  {
    "id": "P81",
    "dept": "ปูนและวัสดุก่อ",
    "cat": "ยาแนว",
    "name": "ยาแนวจระเข้ พรีเมี่ยม พลัส เงิน",
    "size": "สีดำลิกไนต์ 0779",
    "qty": 7,
    "unit": "ถุง",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P81.jpg"
  },
  {
    "id": "P82",
    "dept": "ปูนและวัสดุก่อ",
    "cat": "ยาแนว",
    "name": "ยาแนวจระเข้ พรีเมี่ยม พลัส เงิน",
    "size": "สีเทาปะการัง 0771",
    "qty": 1,
    "unit": "ถุง",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P82.jpg"
  },
  {
    "id": "P83",
    "dept": "ปูนและวัสดุก่อ",
    "cat": "ยาแนว",
    "name": "ยาแนวจระเข้ พรีเมี่ยม พลัส เงิน",
    "size": "สีเทาแกรนิต 0774",
    "qty": 5,
    "unit": "ถุง",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P83.jpg"
  },
  {
    "id": "P84",
    "dept": "ปูนและวัสดุก่อ",
    "cat": "ยาแนว",
    "name": "ยาแนวห้องน้ำ COTTO Power Nano Plaster",
    "size": "สีเทาซีเมนต์",
    "qty": 1,
    "unit": "ถุง",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P84.jpg"
  },
  {
    "id": "P85",
    "dept": "ปูนและวัสดุก่อ",
    "cat": "ยาแนว",
    "name": "ยาแนวบล็อกแก้ว จระเข้",
    "size": "สีขาวไข่มุก 0910",
    "qty": 6,
    "unit": "ถุง",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P85.jpg"
  },
  {
    "id": "P86",
    "dept": "ประปา",
    "cat": "ท่อ PVC",
    "name": "ท่อ PVC สีฟ้า",
    "size": "1/2\"",
    "qty": 13,
    "unit": "ท่อน",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P86.jpg"
  },
  {
    "id": "P87",
    "dept": "ประปา",
    "cat": "ท่อ PVC",
    "name": "ท่อ PVC สีฟ้า",
    "size": "3/4\"",
    "qty": 22,
    "unit": "ท่อน",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P87.jpg"
  },
  {
    "id": "P88",
    "dept": "ประปา",
    "cat": "ท่อ PVC",
    "name": "ท่อ PVC สีฟ้า",
    "size": "1\"",
    "qty": 4,
    "unit": "ท่อน",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P88.jpg"
  },
  {
    "id": "P89",
    "dept": "ประปา",
    "cat": "ท่อ PVC",
    "name": "ท่อ PVC สีฟ้า",
    "size": "1-1/2\" บาง",
    "qty": 2,
    "unit": "ท่อน",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P89.jpg"
  },
  {
    "id": "P90",
    "dept": "ประปา",
    "cat": "ท่อ PVC",
    "name": "ท่อ PVC สีฟ้า",
    "size": "2\" บาง",
    "qty": 3,
    "unit": "ท่อน",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P90.jpg"
  },
  {
    "id": "P91",
    "dept": "ประปา",
    "cat": "ท่อ PVC",
    "name": "ท่อ PVC สีฟ้า",
    "size": "2\" หนา",
    "qty": 3,
    "unit": "ท่อน",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P91.jpg"
  },
  {
    "id": "P92",
    "dept": "ประปา",
    "cat": "ท่อ PVC",
    "name": "ท่อ PVC สีฟ้า",
    "size": "3\"",
    "qty": 5,
    "unit": "ท่อน",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P92.jpg"
  },
  {
    "id": "P93",
    "dept": "ประปา",
    "cat": "ท่อ PVC",
    "name": "ท่อ PVC สีฟ้า",
    "size": "4\"",
    "qty": 2,
    "unit": "ท่อน",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P93.jpg"
  },
  {
    "id": "P94",
    "dept": "ประปา",
    "cat": "ท่อ PVC",
    "name": "ท่อ PVC สีฟ้า",
    "size": "8\"",
    "qty": 1,
    "unit": "ท่อน",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P94.jpg"
  },
  {
    "id": "P95",
    "dept": "ไฟฟ้า",
    "cat": "ท่อร้อยสายไฟ",
    "name": "ท่อร้อยสายไฟ PVC สีเหลือง",
    "size": "3/8\"",
    "qty": 3,
    "unit": "ท่อน",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P95.jpg"
  },
  {
    "id": "P96",
    "dept": "ไฟฟ้า",
    "cat": "ท่อร้อยสายไฟ",
    "name": "ท่อร้อยสายไฟ PVC สีเหลือง",
    "size": "1/2\"",
    "qty": 6,
    "unit": "ท่อน",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P96.jpg"
  },
  {
    "id": "P97",
    "dept": "ไฟฟ้า",
    "cat": "ท่อร้อยสายไฟ",
    "name": "ท่อร้อยสายไฟ PVC สีเหลือง",
    "size": "1\"",
    "qty": 2,
    "unit": "ท่อน",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P97.jpg"
  },
  {
    "id": "P98",
    "dept": "ไฟฟ้า",
    "cat": "ท่อร้อยสายไฟ",
    "name": "ท่อร้อยสายไฟ PVC สีขาว",
    "size": "3/8\"",
    "qty": 5,
    "unit": "ท่อน",
    "min": 0,
    "loc": "สโตร์ตลิ่งชัน",
    "img": "images/P98.jpg"
  }
];
// ---- SEED END ----

function doGet(e) {
  return handle_(Object.assign({ action: 'list' }, (e && e.parameter) || {}));
}

function doPost(e) {
  var body = {};
  try { body = JSON.parse(e.postData.contents); } catch (err) { body = {}; }
  return handle_(body);
}

function handle_(p) {
  try {
    checkPin_(p.pin);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    ensureSheets_(ss);
    var out;
    switch (p.action) {
      case 'list': out = snapshot_(ss); break;
      case 'order': out = withLock_(function () { return order_(ss, p); }); break;
      case 'fulfill': out = withLock_(function () { return fulfill_(ss, p); }); break;
      case 'cancel': out = withLock_(function () { return cancel_(ss, p); }); break;
      case 'move': out = withLock_(function () { return move_(ss, p); }); break;
      case 'adjust': out = withLock_(function () { return adjust_(ss, p); }); break;
      case 'add': out = withLock_(function () { return add_(ss, p); }); break;
      default: throw new Error('ไม่รู้จักคำสั่ง ' + p.action);
    }
    out.ok = true;
    return json_(out);
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function checkPin_(pin) {
  var want = PropertiesService.getScriptProperties().getProperty('TEAM_PIN');
  if (want && String(pin || '') !== String(want)) throw new Error('PIN_REQUIRED');
}

function withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}

function header_(sh, head) {
  sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
  sh.setFrozenRows(1);
}

function ensureSheets_(ss) {
  var items = ss.getSheetByName(SHEET_ITEMS);
  if (!items) {
    items = ss.insertSheet(SHEET_ITEMS, 0);
    header_(items, HEAD_ITEMS);
    items.getRange(1, 4, 1000, 1).setNumberFormat('@'); // ขนาด เช่น 1/2 ต้องเป็นข้อความ ไม่ใช่วันที่
    if (SEED.length) {
      var now = new Date();
      var rows = SEED.map(function (s) { return [s.id, s.cat, s.name, s.size, s.qty, s.unit, s.min, s.loc, now, s.dept || DEFAULT_DEPT]; });
      items.getRange(2, 1, rows.length, HEAD_ITEMS.length).setValues(rows);
    }
    items.autoResizeColumns(1, HEAD_ITEMS.length);
    var first = ss.getSheetByName('Sheet1') || ss.getSheetByName('ชีต1');
    if (first && first.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(first);
  } else if (String(items.getRange(1, HEAD_ITEMS.length).getValue()) !== HEAD_ITEMS[HEAD_ITEMS.length - 1]) {
    header_(items, HEAD_ITEMS); // เพิ่มคอลัมน์ใหม่ให้ชีตรุ่นเก่า
  }
  if (!ss.getSheetByName(SHEET_ORDERS)) {
    var o = ss.insertSheet(SHEET_ORDERS, 1);
    header_(o, HEAD_ORDERS);
    o.getRange(1, 1, 1000, 1).setNumberFormat('@');
  }
  if (!ss.getSheetByName(SHEET_LOG)) header_(ss.insertSheet(SHEET_LOG), HEAD_LOG);
}

function iso_(v) { return v instanceof Date ? v.toISOString() : String(v || ''); }

function readItems_(ss) {
  var sh = ss.getSheetByName(SHEET_ITEMS);
  var last = sh.getLastRow();
  if (last < 2) return [];
  var vals = sh.getRange(2, 1, last - 1, HEAD_ITEMS.length).getValues();
  var out = [];
  for (var i = 0; i < vals.length; i++) {
    var r = vals[i];
    if (!r[0]) continue;
    out.push({
      row: i + 2,
      id: String(r[0]), cat: String(r[1] || 'อื่น ๆ'), name: String(r[2] || ''), size: String(r[3] || ''),
      qty: Number(r[4]) || 0, unit: String(r[5] || 'ชิ้น'), min: r[6] === '' ? 1 : Number(r[6]) || 0,
      loc: String(r[7] || ''), updated: iso_(r[8]), dept: String(r[9] || DEFAULT_DEPT)
    });
  }
  return out;
}

function readLog_(ss) {
  var sh = ss.getSheetByName(SHEET_LOG);
  var last = sh.getLastRow();
  if (last < 2) return [];
  var start = Math.max(2, last - LOG_LIMIT + 1);
  var vals = sh.getRange(start, 1, last - start + 1, HEAD_LOG.length).getValues();
  return vals.reverse().map(function (r) {
    return {
      t: iso_(r[0]), kind: KIND_EN[r[1]] || String(r[1]), id: String(r[2]), name: String(r[3]),
      delta: Number(r[4]) || 0, after: Number(r[5]) || 0,
      by: String(r[6] || ''), site: String(r[7] || ''), note: String(r[8] || '')
    };
  });
}

function parse_(s, d) { try { return JSON.parse(s); } catch (e) { return d; } }

function readOrders_(ss, all) {
  var sh = ss.getSheetByName(SHEET_ORDERS);
  var last = sh.getLastRow();
  if (last < 2) return [];
  var vals = sh.getRange(2, 1, last - 1, HEAD_ORDERS.length).getValues();
  var out = [];
  for (var i = 0; i < vals.length; i++) {
    var r = vals[i];
    if (!r[0]) continue;
    out.push({
      row: i + 2, no: String(r[0]), t: iso_(r[1]), by: String(r[2] || ''), site: String(r[3] || ''),
      need: iso_(r[4]), note: String(r[5] || ''), status: ST_EN[r[6]] || 'pending',
      lines: parse_(r[11], []), handler: String(r[9] || ''), doneAt: iso_(r[10]), given: parse_(r[12], null)
    });
  }
  out.reverse();
  if (!all) {
    var pend = out.filter(function (o) { return o.status === 'pending'; });
    var rest = out.filter(function (o) { return o.status !== 'pending'; }).slice(0, ORDER_LIMIT);
    out = pend.concat(rest);
  }
  return out;
}

function strip_(arr) { return arr.map(function (x) { delete x.row; return x; }); }

function snapshot_(ss) {
  return { items: strip_(readItems_(ss)), log: readLog_(ss), orders: strip_(readOrders_(ss)) };
}

function label_(it) { return (it.name + ' ' + it.size).trim(); }

function clean_(s, max) { return String(s || '').replace(/^[=+\-@]/, "'$&").slice(0, max || 120).trim(); }

function appendLog_(ss, rows) {
  if (!rows.length) return;
  var sh = ss.getSheetByName(SHEET_LOG);
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEAD_LOG.length).setValues(rows);
}

function itemMap_(ss) {
  var items = readItems_(ss), m = {};
  items.forEach(function (it) { m[it.id] = it; });
  return m;
}

// ---------- ใบเบิก ----------
function order_(ss, p) {
  var by = clean_(p.by, 60), site = clean_(p.site, 80), note = clean_(p.note, 200), need = clean_(p.need, 20);
  if (!by) throw new Error('กรุณาใส่ชื่อผู้สั่ง');
  if (!site) throw new Error('กรุณาใส่ไซต์งาน');
  var m = itemMap_(ss);
  var lines = (p.lines || []).map(function (l) {
    var it = m[l && l.id];
    var q = Math.round(Number(l && l.qty));
    if (!it) throw new Error('ไม่พบสินค้ารหัส ' + (l && l.id));
    if (!(q > 0)) throw new Error('จำนวนไม่ถูกต้อง');
    return { id: it.id, name: label_(it), unit: it.unit, qty: q };
  });
  if (!lines.length) throw new Error('ใบเบิกยังไม่มีรายการ');
  var sh = ss.getSheetByName(SHEET_ORDERS);
  var seq = Math.max(0, sh.getLastRow() - 1) + 1;
  var no = 'RQ-' + ('000' + seq).slice(-4);
  var text = lines.map(function (l) { return l.name + ' ×' + l.qty; }).join(' · ');
  var pcs = lines.reduce(function (a, l) { return a + l.qty; }, 0);
  sh.getRange(sh.getLastRow() + 1, 1, 1, HEAD_ORDERS.length).setValues([[
    no, new Date(), by, site, need, note, ST_TH.pending, text, pcs, '', '', JSON.stringify(lines), ''
  ]]);
  var out = snapshot_(ss);
  out.created = no;
  return out;
}

function findOrder_(ss, no) {
  var os = readOrders_(ss, true);
  for (var i = 0; i < os.length; i++) if (os[i].no === String(no)) return os[i];
  throw new Error('ไม่พบใบเบิก ' + no);
}

function fulfill_(ss, p) {
  var by = clean_(p.by, 60);
  if (!by) throw new Error('กรุณาใส่ชื่อผู้จ่ายของ');
  var o = findOrder_(ss, p.no);
  if (o.status !== 'pending') throw new Error('ใบเบิก ' + o.no + ' ถูกจัดการไปแล้ว (' + ST_TH[o.status] + ')');
  var m = itemMap_(ss);
  var giveBy = {};
  (p.lines || []).forEach(function (l) { giveBy[l.id] = Math.max(0, Math.round(Number(l.qty) || 0)); });
  var given = o.lines.map(function (l) {
    var g = giveBy.hasOwnProperty(l.id) ? giveBy[l.id] : l.qty;
    var it = m[l.id];
    if (g > 0 && !it) throw new Error('ไม่พบสินค้า ' + l.name + ' ในคลังแล้ว');
    if (g > l.qty) throw new Error(l.name + ' จ่ายเกินที่สั่ง');
    if (g > 0 && it.qty < g) throw new Error(label_(it) + ' เหลือ ' + it.qty + ' ' + it.unit + ' ไม่พอจ่าย ' + g);
    return { id: l.id, name: l.name, unit: l.unit, qty: l.qty, given: g };
  });
  var any = given.some(function (g) { return g.given > 0; });
  if (!any) throw new Error('ยังไม่ได้ใส่จำนวนที่จ่าย — ถ้าไม่จ่ายเลยให้กดยกเลิกใบเบิก');
  var full = given.every(function (g) { return g.given >= g.qty; });
  var sh = ss.getSheetByName(SHEET_ITEMS), now = new Date(), logRows = [];
  given.forEach(function (g) {
    if (!g.given) return;
    var it = m[g.id];
    it.qty -= g.given;
    sh.getRange(it.row, 5).setValue(it.qty);
    sh.getRange(it.row, 9).setValue(now);
    logRows.push([now, KIND_TH.out, it.id, label_(it), -g.given, it.qty, o.by, o.site, o.no + ' · จ่ายโดย ' + by]);
  });
  appendLog_(ss, logRows);
  var os = ss.getSheetByName(SHEET_ORDERS);
  os.getRange(o.row, 7).setValue(full ? ST_TH.done : ST_TH.partial);
  os.getRange(o.row, 10, 1, 2).setValues([[by, now]]);
  os.getRange(o.row, 13).setValue(JSON.stringify(given));
  return snapshot_(ss);
}

function cancel_(ss, p) {
  var by = clean_(p.by, 60);
  if (!by) throw new Error('กรุณาใส่ชื่อ');
  var o = findOrder_(ss, p.no);
  if (o.status !== 'pending') throw new Error('ใบเบิก ' + o.no + ' ถูกจัดการไปแล้ว');
  var os = ss.getSheetByName(SHEET_ORDERS);
  os.getRange(o.row, 7).setValue(ST_TH.cancel);
  os.getRange(o.row, 10, 1, 2).setValues([[by + (p.reason ? ' — ' + clean_(p.reason, 120) : ''), new Date()]]);
  return snapshot_(ss);
}

// ---------- สต็อกโดยตรง (ออฟฟิศ) ----------
function move_(ss, p) {
  var by = clean_(p.by, 60), site = clean_(p.site, 80), note = clean_(p.note, 200);
  if (!by) throw new Error('กรุณาใส่ชื่อผู้ทำรายการ');
  var lines = (p.lines || []).filter(function (l) { return l && l.id && Number(l.delta); });
  if (!lines.length) throw new Error('ยังไม่ได้เลือกรายการ');
  if (lines.some(function (l) { return Number(l.delta) < 0; }) && !site) throw new Error('กรุณาใส่ไซต์งานที่เบิกไป');
  var m = itemMap_(ss);
  lines.forEach(function (l) {
    var it = m[l.id];
    if (!it) throw new Error('ไม่พบรายการรหัส ' + l.id + ' (อาจถูกลบในชีต)');
    var d = Math.round(Number(l.delta));
    if (it.qty + d < 0) throw new Error(label_(it) + ' เหลือ ' + it.qty + ' ' + it.unit + ' ไม่พอเบิก ' + (-d));
  });
  var sh = ss.getSheetByName(SHEET_ITEMS), now = new Date(), logRows = [];
  lines.forEach(function (l) {
    var it = m[l.id], d = Math.round(Number(l.delta));
    it.qty += d;
    sh.getRange(it.row, 5).setValue(it.qty);
    sh.getRange(it.row, 9).setValue(now);
    logRows.push([now, d < 0 ? KIND_TH.out : KIND_TH.in, it.id, label_(it), d, it.qty, by, site, note]);
  });
  appendLog_(ss, logRows);
  return snapshot_(ss);
}

function adjust_(ss, p) {
  var by = clean_(p.by, 60);
  if (!by) throw new Error('กรุณาใส่ชื่อผู้ทำรายการ');
  var qty = Math.round(Number(p.qty));
  if (!(qty >= 0)) throw new Error('จำนวนไม่ถูกต้อง');
  var it = itemMap_(ss)[String(p.id)];
  if (!it) throw new Error('ไม่พบรายการ');
  var sh = ss.getSheetByName(SHEET_ITEMS), now = new Date();
  var d = qty - it.qty;
  sh.getRange(it.row, 5).setValue(qty);
  sh.getRange(it.row, 9).setValue(now);
  appendLog_(ss, [[now, KIND_TH.adjust, it.id, label_(it), d, qty, by, '', clean_(p.note, 200) || 'นับสต็อกจริง']]);
  return snapshot_(ss);
}

function add_(ss, p) {
  var by = clean_(p.by, 60);
  if (!by) throw new Error('กรุณาใส่ชื่อผู้ทำรายการ');
  var x = p.item || {};
  var name = clean_(x.name, 120);
  if (!name) throw new Error('กรุณาใส่ชื่อรายการ');
  var items = readItems_(ss), maxN = 0;
  items.forEach(function (it) { var n = parseInt(String(it.id).replace(/\D/g, ''), 10); if (n > maxN) maxN = n; });
  var id = 'P' + (maxN + 1 < 100 ? ('0' + (maxN + 1)).slice(-2) : (maxN + 1));
  var qty = Math.max(0, Math.round(Number(x.qty) || 0));
  var now = new Date();
  var row = [id, clean_(x.cat, 40) || 'อื่น ๆ', name, clean_(x.size, 40), qty, clean_(x.unit, 20) || 'ชิ้น',
    Math.max(0, Math.round(Number(x.min))) || 1, clean_(x.loc, 60) || 'Office ตลิ่งชัน', now, clean_(x.dept, 40) || DEFAULT_DEPT];
  var sh = ss.getSheetByName(SHEET_ITEMS);
  sh.getRange(sh.getLastRow() + 1, 1, 1, HEAD_ITEMS.length).setValues([row]);
  appendLog_(ss, [[now, KIND_TH.new, id, (row[2] + ' ' + row[3]).trim(), qty, qty, by, '', '']]);
  return snapshot_(ss);
}
