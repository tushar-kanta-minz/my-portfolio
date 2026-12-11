import mongoose from "mongoose";

const ResumeSchema = new mongoose.Schema(
  {
    fileUrl: { type: String, required: true, trim: true },
    fileName: { type: String, required: true, trim: true },
    cloudinaryPublicId: { type: String, default: "" },
    resourceType: { type: String, default: "raw" },
    mimeType: { type: String, default: "application/pdf" },
    sizeBytes: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true, index: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Resume = mongoose.models.Resume || mongoose.model("Resume", ResumeSchema);
