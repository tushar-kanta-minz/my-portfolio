import mongoose from "mongoose";

const SkillSchema = new mongoose.Schema(
  {
    legacyId: { type: String, index: true, sparse: true },
    categoryId: { type: String, required: true, trim: true, index: true },
    categoryName: { type: String, required: true, trim: true },
    categoryDescription: { type: String, default: "", trim: true },
    name: { type: String, required: true, trim: true },
    iconKey: { type: String, default: "", trim: true },
    logoUrl: { type: String, default: "", trim: true },
    cloudinaryPublicId: { type: String, default: "" },
    brandColor: { type: String, default: "#F5F3EF", trim: true },
    focus: { type: String, default: "", trim: true },
    displayOrder: { type: Number, default: 1, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Skill = mongoose.models.Skill || mongoose.model("Skill", SkillSchema);
