import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getSessionAdmin } from "@/lib/auth";

/** POST /api/admin/upload/book-image — อัปโหลดรูปปกหนังสือ (multipart) */
export async function POST(request: Request) {
  try {
    const admin = await getSessionAdmin();
    if (!admin) {
      return NextResponse.json({ error: "ไม่มีสิทธิ์เข้าถึง" }, { status: 403 });
    }

    const form = await request.formData();
    const file = form.get("image");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "กรุณาเลือกไฟล์รูปภาพ" },
        { status: 400 }
      );
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "ไฟล์รูปต้องมีขนาดไม่เกิน 5 MB" },
        { status: 400 }
      );
    }
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) {
      return NextResponse.json(
        { error: "รองรับเฉพาะไฟล์ jpg, png, webp, gif" },
        { status: 400 }
      );
    }

    const ext =
      file.type === "image/png"
        ? ".png"
        : file.type === "image/webp"
          ? ".webp"
          : file.type === "image/gif"
            ? ".gif"
            : ".jpg";

    const filename = `cover-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}${ext}`;
    const dir = path.join(process.cwd(), "storage", "covers");
    await mkdir(dir, { recursive: true });
    await writeFile(
      path.join(dir, filename),
      Buffer.from(await file.arrayBuffer())
    );

    return NextResponse.json(
      { ok: true, image: `/uploads/covers/${filename}` },
      { status: 201 }
    );
  } catch (e) {
    console.error("upload book image error:", e);
    return NextResponse.json(
      { error: "อัปโหลดรูปไม่สำเร็จ" },
      { status: 500 }
    );
  }
}
