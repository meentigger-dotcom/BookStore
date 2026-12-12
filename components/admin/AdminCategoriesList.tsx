"use client";

import { useCallback, useEffect, useState } from "react";

type Category = {
  category_id: number;
  category_name: string;
  _count: { tb_book: number };
};

export default function AdminCategoriesList() {
  const [items, setItems] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState<"ok" | "err">("ok");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/categories");
      const data = await res.json();
      setItems(data.items ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    if (!name.trim()) {
      setMsgType("err");
      setMsg("กรุณากรอกชื่อหมวดหมู่");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category_name: name.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsgType("err");
        setMsg(data.error ?? "เพิ่มไม่สำเร็จ");
        return;
      }
      setMsgType("ok");
      setMsg(`เพิ่มหมวดหมู่ "${name.trim()}" แล้ว`);
      setName("");
      await load();
    } catch {
      setMsgType("err");
      setMsg("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <small className="eyebrow">CATEGORIES</small>
      <h1>จัดการหมวดหมู่หนังสือ</h1>

      <form className="panel" onSubmit={add} style={{ maxWidth: 520 }}>
        <h2 style={{ fontSize: 18 }}>เพิ่มหมวดหมู่ใหม่</h2>
        <label>
          ชื่อหมวดหมู่
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="เช่น จิตวิทยา, การ์ตูน, นิยายวาย"
            maxLength={100}
          />
        </label>
        <button type="submit" disabled={saving} className="btn small">
          {saving ? "กำลังบันทึก..." : "+ เพิ่มหมวดหมู่"}
        </button>
        <p className="hint">
          * หมวดใหม่จะไปแสดงในตัวเลือกของหน้าจัดการหนังสือทันที
        </p>
      </form>

      {msg && <p className={`notice ${msgType === "ok" ? "ok" : "error"}`}>{msg}</p>}

      {loading ? (
        <p className="empty">กำลังโหลด...</p>
      ) : (
        <div className="table-wrap" style={{ marginTop: 15 }}>
          <table>
            <thead>
              <tr>
                <th style={{ width: 70 }}>ลำดับ</th>
                <th>ชื่อหมวดหมู่</th>
                <th>จำนวนหนังสือ</th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.category_id}>
                  <td>{c.category_id}</td>
                  <td>
                    <b>{c.category_name}</b>
                  </td>
                  <td>{c._count.tb_book} เล่ม</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
