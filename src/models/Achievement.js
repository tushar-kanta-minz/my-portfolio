import mongoose from "mongoose";

const AchievementSchema = new mongoose.Schema(
  {
    legacyId: { type: String, index: true, sparse: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    organization: { type: String, default: "", trim: true },
    issueDate: { type: String, default: "", trim: true },
    category: { type: String, default: "Certificate", trim: true },
    certificateUrl: { type: String, default: "", trim: true },
    certificatePublicId: { type: String, default: "" },
    certificateType: { type: String, default: "", trim: true },
    certificateName: { type: String, default: "", trim: true },
    credentialUrl: { type: String, default: "", trim: true },
    displayOrder: { type: Number, default: 1, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Achievement =
  mongoose.models.Achievement ||
  mongoose.model("Achievement", AchievementSchema);
