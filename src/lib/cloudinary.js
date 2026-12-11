import crypto from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import {
  deleteManagedFileByUrl,
  sanitizeBaseName,
  saveUploadedFile,
  validateUploadFile,
} from "@/lib/storage";

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME.trim(),
    api_key: process.env.CLOUDINARY_API_KEY.trim(),
    api_secret: process.env.CLOUDINARY_API_SECRET.trim(),
    secure: true,
  });
}

function getFolderForCategory(category) {
  const root = (process.env.CLOUDINARY_FOLDER || "portfolio").replace(/^\/+|\/+$/g, "");
  return `${root}/${category}`;
}

export function uploadBufferToCloudinary(
  buffer,
  { category, originalName, ext, mimeType }
) {
  configureCloudinary();

  const safeBase = sanitizeBaseName(originalName);
  const isPdf = ext === ".pdf" || mimeType === "application/pdf";
  const isSvg = ext === ".svg" || mimeType === "image/svg+xml";
  const resourceType = isPdf ? "raw" : "image";
  const suffix = crypto.randomBytes(4).toString("hex");
  const publicIdName = `${Date.now()}-${safeBase}-${suffix}${isPdf ? ".pdf" : ""}`;

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: getFolderForCategory(category),
        public_id: publicIdName,
        resource_type: resourceType,
        overwrite: false,
        use_filename: false,
        ...(isSvg ? { format: "svg" } : {}),
      },
      (err, result) => {
        if (err || !result) {
          return reject(new Error(err?.message || "Cloudinary upload failed."));
        }
        resolve({
          id: crypto.randomUUID(),
          category,
          originalName: originalName || publicIdName,
          publicUrl: result.secure_url,
          cloudinaryPublicId: result.public_id,
          resourceType: result.resource_type || resourceType,
          format: result.format || ext.replace(".", ""),
          mimeType,
          sizeBytes: result.bytes || buffer.length,
          width: result.width || 0,
          height: result.height || 0,
          storageProvider: "cloudinary",
        });
      }
    );

    uploadStream.end(buffer);
  });
}

/**
 * Validates and stores a file using Cloudinary in production (or when configured),
 * refusing local filesystem writes on Vercel serverless deployments.
 */
export async function uploadManagedAsset(file, category, acceptMode = "image") {
  if (isCloudinaryConfigured()) {
    const validated = await validateUploadFile(file, category, acceptMode);
    return uploadBufferToCloudinary(validated.buffer, {
      category,
      originalName: validated.originalName,
      ext: validated.ext,
      mimeType: validated.mimeType,
    });
  }

  if (process.env.VERCEL === "1" || process.env.NODE_ENV === "production") {
    if (process.env.VERCEL === "1") {
      throw new Error(
        "Cloudinary environment variables (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are required for uploads on Vercel."
      );
    }
  }

  return saveUploadedFile(file, category, acceptMode);
}

/**
 * Safely deletes a stored asset either from Cloudinary (by publicId) or local disk.
 */
export async function deleteManagedAsset({ publicUrl, cloudinaryPublicId, resourceType }) {
  if (cloudinaryPublicId && isCloudinaryConfigured()) {
    configureCloudinary();
    try {
      await cloudinary.uploader.destroy(cloudinaryPublicId, {
        resource_type: resourceType || "image",
        invalidate: true,
      });
      return true;
    } catch {
      return false;
    }
  }

  if (publicUrl && publicUrl.startsWith("/api/uploads/")) {
    return deleteManagedFileByUrl(publicUrl);
  }

  return false;
}
