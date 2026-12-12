import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";

/** ระยะเวลาชำระเงิน (ชั่วโมง) — ปรับได้ตามข้อตกลงกับเจ้าของร้าน */
export const PAYMENT_WINDOW_HOURS = 24;

/** สร้างรหัสคำสั่งซื้อรูปแบบ CSB-YYYYMMDD-0001 */
export function formatOrderCode(date: Date, seq: number): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `CSB-${yyyy}${mm}${dd}-${String(seq).padStart(4, "0")}`;
}

/** หาเลขลำดับถัดไปของวันนั้น (กันซ้ำด้วยการเช็คใน DB) */
export async function nextOrderCode(
  tx: Prisma.TransactionClient,
  date = new Date()
): Promise<string> {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const count = await tx.tb_order.count({
    where: { order_date: { gte: start, lt: end } },
  });

  let seq = count + 1;
  let code = formatOrderCode(date, seq);
  // กรณีลบออเดอร์/ย้อนหลัง ทำให้รหัสซ้ำ — ขยับจนไม่ซ้ำ
  for (let i = 0; i < 50; i++) {
    const exists = await tx.tb_order.findUnique({
      where: { order_code: code },
      select: { order_id: true },
    });
    if (!exists) return code;
    seq += 1;
    code = formatOrderCode(date, seq);
  }
  // fallback: เติมเวลาลงไป
  return `CSB-${Date.now()}`;
}

/** เวลาหมดอายุชำระเงิน */
export function paymentDueAt(from = new Date()): Date {
  return new Date(from.getTime() + PAYMENT_WINDOW_HOURS * 60 * 60 * 1000);
}

/**
 * ยกเลิกคำสั่งซื้อที่เลยกำหนดชำระเงิน + คืนสต็อก
 * เรียกก่อนดึงข้อมูลออเดอร์ (lazy expiry) — ใช้ updateMany เพื่อกันคืนสต็อกซ้ำ
 */
export async function expireOverdueOrders(cusId?: number): Promise<number> {
  const now = new Date();
  const overdue = await prisma.tb_order.findMany({
    where: {
      order_status: "รอชำระเงิน",
      payment_due: { not: null, lt: now },
      ...(cusId ? { cus_id: cusId } : {}),
    },
    select: {
      order_id: true,
      tb_order_detail: { select: { book_id: true, quantity: true } },
    },
  });

  let cancelled = 0;
  for (const order of overdue) {
    const done = await prisma.$transaction(async (tx) => {
      const changed = await tx.tb_order.updateMany({
        where: { order_id: order.order_id, order_status: "รอชำระเงิน" },
        data: { order_status: "ยกเลิก" },
      });
      if (changed.count === 0) return false;

      for (const d of order.tb_order_detail) {
        await tx.tb_book.update({
          where: { book_id: d.book_id },
          data: { stock_quantity: { increment: d.quantity } },
        });
      }
      return true;
    });
    if (done) cancelled++;
  }
  return cancelled;
}
