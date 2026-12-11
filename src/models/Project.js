import mongoose from "mongoose";

const GalleryItemSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, default: "" },
    caption: { type: String, default: "", trim: true },
  },
  { _id: false }
);

const ProjectSchema = new mongoose.Schema(
  {
    legacyId: { type: String, index: true, sparse: true },
    indexLabel: { type: String, default: "001", trim: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: "", trim: true },
    category: { type: String, default: "Engineering", trim: true, index: true },
    year: { type: String, default: "2026", trim: true },
    description: { type: String, default: "", trim: true },
    longDescription: { type: String, default: "", trim: true },
    thumbnailUrl: {
      type: String,
      default: "/images/projects/neural-vision.jpg",
      trim: true,
    },
    thumbnailPublicId: { type: String, default: "" },
    gallery: { type: [GalleryItemSchema], default: [] },
    techStack: { type: [String], default: [] },
    githubUrl: { type: String, default: "", trim: true },
    liveUrl: { type: String, default: "", trim: true },
    highlights: { type: [String], default: [] },
    scale: { type: Number, default: 1, min: 0.6, max: 1.5 },
    featured: { type: Boolean, default: false, index: true },
    displayOrder: { type: Number, default: 1, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Project =
  mongoose.models.Project || mongoose.model("Project", ProjectSchema);
