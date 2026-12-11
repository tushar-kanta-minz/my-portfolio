import mongoose from "mongoose";

const MediaAssetSchema = new mongoose.Schema(
  {
    legacyId: { type: String, index: true, sparse: true },
    category: {
      type: String,
      required: true,
      enum: [
        "backgrounds",
        "portraits",
        "about",
        "resumes",
        "certificates",
        "skills",
        "projects",
        "settings",
        "other",
      ],
      index: true,
    },
    originalName: { type: String, required: true, trim: true },
    publicUrl: { type: String, required: true, trim: true, index: true },
    cloudinaryPublicId: { type: String, default: "", index: true, sparse: true },
    resourceType: { type: String, default: "image" },
    format: { type: String, default: "" },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, default: 0, min: 0 },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    isActive: { type: Boolean, default: false, index: true },
    storageProvider: {
      type: String,
      enum: ["cloudinary", "local"],
      default: "cloudinary",
    },
  },
  { timestamps: true }
);

export const MediaAsset =
  mongoose.models.MediaAsset || mongoose.model("MediaAsset", MediaAssetSchema);
