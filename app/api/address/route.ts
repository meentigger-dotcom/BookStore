import { NextResponse } from "next/server";
import { PROVINCES, districtsOf, subdistrictsOf } from "@/lib/thai-address";

/**
 * GET /api/address — ข้อมูลที่อยู่ไทยสำหรับ dropdown
 *  - ไม่ส่งอะไร        → { provinces: [...] }
 *  - ?province=...      → { districts: [...] }
 *  - ?province=&district= → { subdistricts: [{name, postcode}] }
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const province = (url.searchParams.get("province") ?? "").trim();
  const district = (url.searchParams.get("district") ?? "").trim();

  try {
    if (province && district) {
      return NextResponse.json(
        { subdistricts: subdistrictsOf(province, district) },
        { headers: { "Cache-Control": "public, max-age=86400" } }
      );
    }
    if (province) {
      return NextResponse.json(
        { districts: districtsOf(province) },
        { headers: { "Cache-Control": "public, max-age=86400" } }
      );
    }
    return NextResponse.json(
      { provinces: PROVINCES },
      { headers: { "Cache-Control": "public, max-age=86400" } }
    );
  } catch (e) {
    console.error("api/address error:", e);
    return NextResponse.json(
      { error: "โหลดข้อมูลที่อยู่ไม่สำเร็จ" },
      { status: 500 }
    );
  }
}
