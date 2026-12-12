"use client";

import { useEffect, useRef, useState } from "react";

function fmtLeft(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(total / 3600)).padStart(2, "0");
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

/**
 * นับถอยหลังเวลาชำระเงิน
 * - ถ้าหมดเวลา จะเรียก onExpire หนึ่งครั้ง (หน้าเว็บจะโหลดใหม่ → เซิร์ฟเวอร์ยกเลิก + คืนสต็อก)
 */
export default function PaymentCountdown({
  due,
  status,
  onExpire,
}: {
  due: string | null;
  status: string;
  onExpire?: () => void;
}) {
  const target = due ? new Date(due).getTime() : 0;
  const [left, setLeft] = useState(() => Math.max(0, target - Date.now()));
  const fired = useRef(false);

  useEffect(() => {
    if (!due || status !== "รอชำระเงิน") return;
    const tick = () => {
      const ms = Math.max(0, target - Date.now());
      setLeft(ms);
      if (ms <= 0 && !fired.current) {
        fired.current = true;
        // ให้เซิร์ฟเวอร์ตรวจและยกเลิกออเดอร์
        onExpire?.();
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [due, status, target, onExpire]);

  if (!due || status !== "รอชำระเงิน") return null;

  if (left <= 0) {
    return (
      <p className="notice error">
        ⏰ หมดเวลาชำระเงินแล้ว — ระบบกำลังยกเลิกคำสั่งซื้อและคืนสต็อก
      </p>
    );
  }

  if (left < 60 * 60 * 1000) {
    return (
      <p className="notice error">
        ⏰ กรุณาชำระเงินภายใน <b>{fmtLeft(left)}</b> (ก่อน{" "}
        {new Date(due).toLocaleString("th-TH")})
      </p>
    );
  }

  return (
    <p className="notice ok">
      ⏳ กรุณาชำระเงินภายใน <b>{fmtLeft(left)}</b> — หมดเขต{" "}
      {new Date(due).toLocaleString("th-TH")}
    </p>
  );
}
