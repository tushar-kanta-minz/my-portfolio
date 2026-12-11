import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { resolveManagedFilePath } from "@/lib/storage";

export const dynamic = "force-dynamic";

const MIME_BY_EXT = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};

export async function GET(request, context) {
  const params = await context.params;
  const slug = params?.slug;
  const filePath = resolveManagedFilePath(slug);

  if (!filePath) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  try {
    const buffer = fs.readFileSync(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || "application/octet-stream";
    const { searchParams } = new URL(request.url);
    const download = searchParams.get("download") === "1";
    const fileName = path.basename(filePath);

    const headers = {
      "Content-Type": contentType,
      "Content-Length": String(buffer.length),
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    };

    if (download) {
      headers["Content-Disposition"] = `attachment; filename="${fileName}"`;
    } else if (ext === ".pdf") {
      headers["Content-Disposition"] = `inline; filename="${fileName}"`;
    }

    return new NextResponse(buffer, { status: 200, headers });
  } catch {
    return NextResponse.json({ error: "Unable to read file." }, { status: 500 });
  }
}
