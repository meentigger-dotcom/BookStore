// ชุดข้อมูลที่อยู่ไทย (จังหวัด/อำเภอ/ตำบล/รหัสไปรษณีย์)
// ใช้แพ็กเกจ thai-address-database (ข้อมูล สสจ. / jquery.Thailand.js)

type SubdistrictRow = {
  district: string; // ตำบล/แขวง
  amphoe: string; // อำเภอ/เขต
  province: string;
  zipcode: string;
};

// eslint-disable-next-line @typescript-eslint/no-require-imports
const db = require("thai-address-database") as {
  searchAddressByProvince: (province: string, maxResult?: number) => SubdistrictRow[];
};

export const PROVINCES: string[] = [
  "กรุงเทพมหานคร", "กระบี่", "กาญจนบุรี", "กาฬสินธุ์", "กำแพงเพชร",
  "ขอนแก่น", "จันทบุรี", "ฉะเชิงเทรา", "ชลบุรี", "ชัยนาท",
  "ชัยภูมิ", "ชุมพร", "เชียงราย", "เชียงใหม่", "ตรัง",
  "ตราด", "ตาก", "นครนายก", "นครปฐม", "นครพนม",
  "นครราชสีมา", "นครศรีธรรมราช", "นครสวรรค์", "นนทบุรี", "นราธิวาส",
  "น่าน", "บึงกาฬ", "บุรีรัมย์", "ปทุมธานี", "ประจวบคีรีขันธ์",
  "ปราจีนบุรี", "ปัตตานี", "พระนครศรีอยุธยา", "พะเยา", "พังงา",
  "พัทลุง", "พิจิตร", "พิษณุโลก", "เพชรบุรี", "เพชรบูรณ์",
  "แพร่", "ภูเก็ต", "มหาสารคาม", "มุกดาหาร", "แม่ฮ่องสอน",
  "ยโสธร", "ยะลา", "ร้อยเอ็ด", "ระนอง", "ระยอง",
  "ราชบุรี", "ลพบุรี", "ลำปาง", "ลำพูน", "เลย",
  "ศรีสะเกษ", "สกลนคร", "สงขลา", "สตูล", "สมุทรปราการ",
  "สมุทรสงคราม", "สมุทรสาคร", "สระแก้ว", "สระบุรี", "สิงห์บุรี",
  "สุโขทัย", "สุพรรณบุรี", "สุราษฎร์ธานี", "สุรินทร์", "หนองคาย",
  "หนองบัวลำภู", "อ่างทอง", "อำนาจเจริญ", "อุดรธานี", "อุตรดิตถ์",
  "อุทัยธานี", "อุบลราชธานี",
];

function rowsOfProvince(province: string): SubdistrictRow[] {
  if (!province) return [];
  return db.searchAddressByProvince(province, 9999) ?? [];
}

/** รายชื่ออำเภอ/เขต ของจังหวัด */
export function districtsOf(province: string): string[] {
  const rows = rowsOfProvince(province);
  return [...new Set(rows.map((r) => r.amphoe))].sort((a, b) =>
    a.localeCompare(b, "th")
  );
}

/** รายชื่อตำบล/แขวง + รหัสไปรษณีย์ ของอำเภอ */
export function subdistrictsOf(
  province: string,
  district: string
): Array<{ name: string; postcode: string }> {
  const rows = rowsOfProvince(province).filter((r) => r.amphoe === district);
  const map = new Map<string, string>();
  for (const r of rows) {
    if (!map.has(r.district)) map.set(r.district, r.zipcode);
  }
  return [...map.entries()]
    .map(([name, postcode]) => ({ name, postcode }))
    .sort((a, b) => a.name.localeCompare(b.name, "th"));
}

/** ตรวจว่าจังหวัด/อำเภอ/ตำบล มีจริงในฐานข้อมูล */
export function validateThaiAddress(
  province: string,
  district: string,
  subdistrict: string,
  postcode: string
): boolean {
  const rows = rowsOfProvince(province);
  return rows.some(
    (r) =>
      r.amphoe === district &&
      r.district === subdistrict &&
      r.zipcode === postcode
  );
}
