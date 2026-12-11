import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const UPLOAD_ROOT = path.join(process.cwd(), "storage", "uploads");
export const ALLOWED_CATEGORIES = new Set([
  "backgrounds",
  "portraits",
  "about",
  "resumes",
  "certificates",
  "skills",
  "projects",
  "settings",
  "other",
]);

const IMAGE_MIMES = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
  "image/x-icon": ".ico",
  "image/vnd.microsoft.icon": ".ico",
};

const PDF_MIMES = {
  "application/pdf": ".pdf",
};

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_PDF_BYTES = 15 * 1024 * 1024;

export function sanitizeBaseName(name) {
  return (
    String(name || "file")
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "asset"
  );
}

function hasValidMagicBytes(buffer, ext) {
  if (!buffer || buffer.length < 4) return false;
  if (ext === ".pdf") {
    return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
  }
  if (ext === ".png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (ext === ".jpg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (ext === ".gif") {
    const head = buffer.subarray(0, 4).toString("ascii");
    return head === "GIF8";
  }
  if (ext === ".webp") {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (ext === ".ico") {
    return buffer[0] === 0x00 && buffer[1] === 0x00 && buffer[2] === 0x01 && buffer[3] === 0x00;
  }
  if (ext === ".svg") {
    const text = buffer.subarray(0, 1024).toString("utf8").toLowerCase();
    return text.includes("<svg");
  }
  return false;
}

/**
 * Validates file type via MIME, extension fallback, size limit, and magic bytes.
 * Shared across Cloudinary and local fallback upload handlers.
 */
export async function validateUploadFile(file, category, acceptMode = "image") {
  if (!ALLOWED_CATEGORIES.has(category)) {
    throw new Error("Unsupported upload category.");
  }
  if (!file || typeof file.arrayBuffer !== "function") {
    throw new Error("No file provided.");
  }

  const mime = String(file.type || "").toLowerCase();
  const allowedMap =
    acceptMode === "pdf"
      ? PDF_MIMES
      : acceptMode === "image-or-pdf"
      ? { ...IMAGE_MIMES, ...PDF_MIMES }
      : IMAGE_MIMES;

  let ext = allowedMap[mime];
  if (!ext) {
    const rawExt = path.extname(String(file.name || "")).toLowerCase();
    const fallbackByExt = {
      ".jpg": ".jpg",
      ".jpeg": ".jpg",
      ".png": ".png",
      ".webp": ".webp",
      ".gif": ".gif",
      ".svg": ".svg",
      ".ico": ".ico",
      ".pdf": ".pdf",
    };
    const candidate = fallbackByExt[rawExt];
    if (candidate && Object.values(allowedMap).includes(candidate)) {
      ext = candidate;
    }
  }

  if (!ext) {
    throw new Error(
      acceptMode === "pdf"
        ? "Only PDF files are accepted."
        : acceptMode === "image-or-pdf"
        ? "Only image (JPG, PNG, WebP, SVG) or PDF files are accepted."
        : "Only image files (JPG, PNG, WebP, GIF, SVG, ICO) are accepted."
    );
  }

  const maxBytes = ext === ".pdf" ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.length === 0) {
    throw new Error("Uploaded file is empty.");
  }
  if (buffer.length > maxBytes) {
    throw new Error(
      `File exceeds size limit (${Math.round(maxBytes / (1024 * 1024))}MB max).`
    );
  }
  if (!hasValidMagicBytes(buffer, ext)) {
    throw new Error("File signature does not match its declared type.");
  }

  const resolvedMime =
    mime && allowedMap[mime]
      ? mime
      : ext === ".pdf"
      ? "application/pdf"
      : ext === ".svg"
      ? "image/svg+xml"
      : ext === ".ico"
      ? "image/x-icon"
      : ext === ".png"
      ? "image/png"
      : ext === ".webp"
      ? "image/webp"
      : ext === ".gif"
      ? "image/gif"
      : "image/jpeg";

  return {
    buffer,
    ext,
    mimeType: resolvedMime,
    originalName: String(file.name || `asset${ext}`),
    safeBase: sanitizeBaseName(file.name),
  };
}

/**
 * Local fallback writer (never used on Vercel serverless deployment).
 */
export async function saveUploadedFile(file, category, acceptMode = "image") {
  const { buffer, ext, mimeType, originalName, safeBase } = await validateUploadFile(
    file,
    category,
    acceptMode
  );

  const id = crypto.randomUUID();
  const storedName = `${Date.now()}-${safeBase}-${id.slice(0, 8)}${ext}`;
  const targetDir = path.join(UPLOAD_ROOT, category);
  fs.mkdirSync(targetDir, { recursive: true });

  const fullPath = path.join(targetDir, storedName);
  fs.writeFileSync(fullPath, buffer);

  return {
    id,
    category,
    originalName,
    storedPath: `${category}/${storedName}`,
    publicUrl: `/api/uploads/${category}/${storedName}`,
    cloudinaryPublicId: "",
    resourceType: ext === ".pdf" ? "raw" : "image",
    format: ext.replace(".", ""),
    mimeType,
    sizeBytes: buffer.length,
    width: 0,
    height: 0,
    storageProvider: "local",
  };
}

export function deleteManagedFileByUrl(publicUrl) {
  if (!publicUrl || typeof publicUrl !== "string") return false;
  const prefix = "/api/uploads/";
  if (!publicUrl.startsWith(prefix)) return false;

  const relative = publicUrl.slice(prefix.length).replace(/^\/+/, "");
  const resolved = path.resolve(UPLOAD_ROOT, relative);
  const rootResolved = path.resolve(UPLOAD_ROOT);

  if (!resolved.startsWith(rootResolved + path.sep)) {
    return false;
  }

  try {
    if (fs.existsSync(resolved)) {
      fs.unlinkSync(resolved);
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function resolveManagedFilePath(segments) {
  if (!Array.isArray(segments) || segments.length !== 2) return null;
  const [category, filename] = segments;
  if (!ALLOWED_CATEGORIES.has(category)) return null;
  if (
    !filename ||
    filename.includes("..") ||
    filename.includes("/") ||
    filename.includes("\\")
  ) {
    return null;
  }

  const resolved = path.resolve(UPLOAD_ROOT, category, filename);
  const rootResolved = path.resolve(UPLOAD_ROOT);
  if (!resolved.startsWith(rootResolved + path.sep)) return null;
  if (!fs.existsSync(resolved)) return null;
  return resolved;
}
