import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { expireOverdueOrders } from "@/lib/orders";

/**
 * GET /api/track?code=CSB-20261212-0001 (หรือ ?order_id=123)
 * เช็คสถานะพัสดุของคำสั่งซื้อ — เจ้าของหรือแอดมินเท่านั้น
 */
export async function GET(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "ยังไม่ได้เข้าสู่ระบบ" }, { status: 401 });
    }

    const url = new URL(request.url);
    const raw =
      (url.searchParams.get("code") ?? url.searchParams.get("order_id") ?? "")
        .trim();

    if (!raw) {
      return NextResponse.json(
        { error: "กรุณากรอกรหัสคำสั่งซื้อ" },
        { status: 400 }
      );
    }

    const isAdmin = user.member_type === "แอดมิน";
    await expireOverdueOrders(isAdmin ? undefined : user.cus_id);

    const numeric = Number(raw);
    const where =
      Number.isInteger(numeric) && numeric > 0
        ? { order_id: numeric }
        : { order_code: raw.toUpperCase() };

    const order = await prisma.tb_order.findFirst({
      where: {
        ...where,
        ...(isAdmin ? {} : { cus_id: user.cus_id }),
      },
      select: {
        order_id: true,
        order_code: true,
        order_status: true,
        order_date: true,
        payment_due: true,
        total_price: true,
        tb_delivery: {
          orderBy: { delivery_id: "desc" },
          take: 1,
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "ไม่พบคำสั่งซื้อของคุณ" },
        { status: 404 }
      );
    }

    return NextResponse.json({ order });
  } catch (e) {
    console.error("api/track error:", e);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในระบบ" },
      { status: 500 }
    );
  }
}
