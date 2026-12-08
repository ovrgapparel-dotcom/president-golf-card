import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ALLOWED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".svg",
  ".mp4",
  ".webm",
  ".mov",
]);

const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Aucun fichier reçu." }, { status: 400 });
    }
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "Fichier trop volumineux (maximum 25 Mo)." },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name || "").toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: "Format non supporté. Utilisez JPG, PNG, WEBP, SVG, MP4, WEBM ou MOV." },
        { status: 400 }
      );
    }

    const safeBase = path
      .basename(file.name, ext)
      .replace(/[^a-zA-Z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "media";
    const filename = `${safeBase}-${Date.now()}${ext}`;

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    const bytes = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadDir, filename), bytes);

    const isVideo = ext === ".mp4" || ext === ".webm" || ext === ".mov";
    return NextResponse.json({
      ok: true,
      url: `/uploads/${filename}`,
      kind: isVideo ? "video" : "image",
      filename,
    });
  } catch {
    return NextResponse.json(
      { error: "Impossible d'enregistrer le fichier." },
      { status: 500 }
    );
  }
}
