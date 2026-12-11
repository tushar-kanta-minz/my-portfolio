import mongoose from "mongoose";

const HomepageSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: "default",
      unique: true,
    },
    name: { type: String, required: true, trim: true },
    shortName: { type: String, default: "", trim: true },
    headline: { type: String, required: true, trim: true },
    headlineAccent: { type: String, default: "", trim: true },
    designation: { type: String, default: "", trim: true },
    description: { type: String, default: "", trim: true },
    editorialNote: { type: String, default: "", trim: true },
    location: { type: String, default: "India", trim: true },
    availability: { type: String, default: "", trim: true },
    email: { type: String, default: "", trim: true },
    profileImage: { type: String, default: "/images/portrait.jpg", trim: true },
    profileImagePublicId: { type: String, default: "" },
    heroBackdrop: {
      enabled: { type: Boolean, default: true },
      image: { type: String, default: "/images/myImage.jpeg" },
      cloudinaryPublicId: { type: String, default: "" },
      alt: { type: String, default: "Portfolio hero backdrop" },
      dimOpacity: { type: Number, default: 0.44, min: 0, max: 0.95 },
    },
    ctaPrimaryLabel: { type: String, default: "View Projects", trim: true },
    ctaSecondaryLabel: { type: String, default: "Download Resume", trim: true },
    sectionVisibility: {
      hero: { type: Boolean, default: true },
      about: { type: Boolean, default: true },
      projects: { type: Boolean, default: true },
      skills: { type: Boolean, default: true },
      achievements: { type: Boolean, default: true },
      contact: { type: Boolean, default: true },
    },
    projectsSection: {
      eyebrow: { type: String, default: "02 — Selected Universe" },
      annotation: { type: String, default: "hover to pause • drag to orbit" },
      heading: { type: String, default: "Projects in Orbit" },
      subheading: { type: String, default: "" },
    },
    skillsSection: {
      eyebrow: { type: String, default: "03 — Technical Arsenal" },
      annotation: { type: String, default: "crafted across stacks" },
      heading: { type: String, default: "Tools & Technologies" },
    },
    achievementsSection: {
      eyebrow: { type: String, default: "04 — Recognition & Credentials" },
      annotation: { type: String, default: "milestones & certifications" },
      heading: { type: String, default: "Achievements & Certificates" },
      subheading: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

export const Homepage =
  mongoose.models.Homepage || mongoose.model("Homepage", HomepageSchema);
