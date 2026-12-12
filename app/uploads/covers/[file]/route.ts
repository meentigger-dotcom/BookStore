import { readFile } from "node:fs/promises";
import path from "node:path";

/** เสิร์ฟรูปปกที่อัปโหลดใหม่: /uploads/covers/<filename> */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> }
) {
  const { file } = await params;

  if (!/^[A-Za-z0-9._-]+$/.test(file) || file.startsWith(".")) {
    return new Response("Not found", { status: 404 });
  }

  const candidates = [
    path.join(process.cwd(), "storage", "covers", file),
    path.join(process.cwd(), "public", "images", file),
  ];

  for (const full of candidates) {
    try {
      const data = await readFile(full);
      const ext = path.extname(file).toLowerCase();
      const type =
        ext === ".png"
          ? "image/png"
          : ext === ".webp"
            ? "image/webp"
            : ext === ".gif"
              ? "image/gif"
              : "image/jpeg";

      return new Response(new Uint8Array(data), {
        headers: {
          "Content-Type": type,
          "Content-Length": String(data.length),
          "Cache-Control": "public, max-age=86400, immutable",
        },
      });
    } catch {
      // ลอง path ถัดไป
    }
  }

  return new Response("Not found", { status: 404 });
}
