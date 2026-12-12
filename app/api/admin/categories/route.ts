import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionAdmin } from "@/lib/auth";

/** GET /api/admin/categories — หมวดหมู่ทั้งหมด + จำนวนหนังสือ */
export async function GET() {
  try {
    const admin = await getSessionAdmin();
    if (!admin) {
      return NextResponse.json({ error: "ไม่มีสิทธิ์เข้าถึง" }, { status: 403 });
    }

    const categories = await prisma.tb_category.findMany({
      orderBy: { category_id: "asc" },
      include: { _count: { select: { tb_book: true } } },
    });

    return NextResponse.json({ items: categories });
  } catch (e) {
    console.error("admin/categories GET error:", e);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในระบบ" },
      { status: 500 }
    );
  }
}

/** POST /api/admin/categories — เพิ่มหมวดหมู่ใหม่ */
export async function POST(request: Request) {
  try {
    const admin = await getSessionAdmin();
    if (!admin) {
      return NextResponse.json({ error: "ไม่มีสิทธิ์เข้าถึง" }, { status: 403 });
    }

    const body = await request.json();
    const name = String(body.category_name ?? "").trim();
    if (!name) {
      return NextResponse.json(
        { error: "กรุณากรอกชื่อหมวดหมู่" },
        { status: 400 }
      );
    }
    if (name.length > 100) {
      return NextResponse.json(
        { error: "ชื่อหมวดหมู่ยาวเกิน 100 ตัวอักษร" },
        { status: 400 }
      );
    }

    const exists = await prisma.tb_category.findFirst({
      where: { category_name: name },
    });
    if (exists) {
      return NextResponse.json(
        { error: "มีหมวดหมู่นี้อยู่แล้ว" },
        { status: 409 }
      );
    }

    const created = await prisma.tb_category.create({
      data: { category_name: name },
    });

    return NextResponse.json({ ok: true, category: created }, { status: 201 });
  } catch (e) {
    console.error("admin/categories POST error:", e);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในระบบ" },
      { status: 500 }
    );
  }
}
