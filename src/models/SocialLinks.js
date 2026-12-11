import mongoose from "mongoose";

const SocialLinkSchema = new mongoose.Schema(
  {
    legacyId: { type: String, index: true, sparse: true },
    platform: { type: String, required: true, trim: true, lowercase: true },
    label: { type: String, required: true, trim: true },
    handle: { type: String, default: "", trim: true },
    url: { type: String, default: "", trim: true },
    enabled: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 1, index: true },
  },
  { timestamps: true }
);

export const SocialLinks =
  mongoose.models.SocialLinks || mongoose.model("SocialLinks", SocialLinkSchema);
