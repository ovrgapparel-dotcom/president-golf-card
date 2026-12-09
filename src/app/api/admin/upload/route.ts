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

    const bytes = Buffer.from(await file.arrayBuffer());
    const isVideo = ext === ".mp4" || ext === ".webm" || ext === ".mov";

    try {
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await mkdir(uploadDir, { recursive: true });
      await writeFile(path.join(uploadDir, filename), bytes);
      return NextResponse.json({
        ok: true,
        url: `/uploads/${filename}`,
        kind: isVideo ? "video" : "image",
        filename,
      });
    } catch {
      // Read-only serverless filesystem fallback (e.g., Vercel)
      if (bytes.byteLength <= 2 * 1024 * 1024) {
        const mime =
          file.type ||
          (isVideo ? "video/mp4" : ext === ".svg" ? "image/svg+xml" : "image/jpeg");
        const dataUrl = `data:${mime};base64,${bytes.toString("base64")}`;
        return NextResponse.json({
          ok: true,
          url: dataUrl,
          kind: isVideo ? "video" : "image",
          filename,
        });
      }
      return NextResponse.json(
        {
          error:
            "Stockage serveur en lecture seule : utilisez un fichier de moins de 2 Mo ou une URL externe.",
        },
        { status: 400 }
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Impossible d'enregistrer le fichier." },
      { status: 500 }
    );
  }
}
