import mongoose from "mongoose";

const WebsiteSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: "default",
      unique: true,
    },
    siteTitle: {
      type: String,
      default: "Tushar Kanta Minz — Developer Portfolio",
      trim: true,
    },
    siteDescription: {
      type: String,
      default:
        "I build modern web applications, explore intelligent technologies, and turn creative ideas into practical digital experiences.",
      trim: true,
    },
    keywords: {
      type: [String],
      default: [
        "Tushar Kanta Minz",
        "Software Developer",
        "Machine Learning",
        "Next.js Portfolio",
        "Creative Developer",
      ],
    },
    faviconUrl: { type: String, default: "", trim: true },
    faviconPublicId: { type: String, default: "" },
    ogImageUrl: { type: String, default: "", trim: true },
    ogImagePublicId: { type: String, default: "" },
    footerTagline: {
      type: String,
      default: "Crafted with code, motion & quiet precision.",
      trim: true,
    },
    copyrightText: { type: String, default: "", trim: true },
    themeAccentColor: { type: String, default: "#D6A45C", trim: true },
    showParticleOverlay: { type: Boolean, default: true },
    contact: {
      eyebrow: { type: String, default: "05 — Dialogue" },
      annotation: { type: String, default: "let's build something memorable" },
      heading: {
        type: String,
        default: "Have an idea, role, or experiment worth exploring?",
      },
      subheading: {
        type: String,
        default:
          "Whether it is a full-stack product, an interactive web experience, or a machine learning prototype, I would love to connect.",
      },
      email: { type: String, default: "tusharminz71@gmail.com" },
      responseNote: { type: String, default: "Typically responds within 24–48 hours" },
    },
  },
  { timestamps: true }
);

export const WebsiteSettings =
  mongoose.models.WebsiteSettings ||
  mongoose.model("WebsiteSettings", WebsiteSettingsSchema);
