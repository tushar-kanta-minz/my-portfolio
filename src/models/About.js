import mongoose from "mongoose";

const AboutParagraphSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { _id: false }
);

const AboutCardSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    detail: { type: String, default: "", trim: true },
    note: { type: String, default: "", trim: true },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { _id: false }
);

const AboutSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: "default",
      unique: true,
    },
    eyebrow: { type: String, default: "01 — About Me", trim: true },
    annotation: { type: String, default: "engineering with intention", trim: true },
    heading: { type: String, default: "ABOUT ME", trim: true },
    image: { type: String, default: "/images/about-visual.jpg", trim: true },
    cloudinaryPublicId: { type: String, default: "" },
    educationSummary: { type: String, default: "", trim: true },
    paragraphs: { type: [AboutParagraphSchema], default: [] },
    cards: { type: [AboutCardSchema], default: [] },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const About = mongoose.models.About || mongoose.model("About", AboutSchema);
