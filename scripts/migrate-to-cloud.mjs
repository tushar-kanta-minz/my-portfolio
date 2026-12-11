/**
 * Idempotent Migration Script: SQLite + local storage/uploads/ -> MongoDB Atlas + Cloudinary
 * -----------------------------------------------------------------------------------------
 * Safely preserves all existing local files and SQLite data during migration.
 * Usage:
 *   1. Ensure .env.local has MONGODB_URI, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
 *   2. Run: npm run migrate:cms
 */

import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import bcrypt from "bcryptjs";
import { v2 as cloudinary } from "cloudinary";
import mongoose from "mongoose";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const MONGODB_URI = process.env.MONGODB_URI?.trim();
const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME?.trim();
const API_KEY = process.env.CLOUDINARY_API_KEY?.trim();
const API_SECRET = process.env.CLOUDINARY_API_SECRET?.trim();
const ROOT_FOLDER = (process.env.CLOUDINARY_FOLDER || "portfolio").replace(
  /^\/+|\/+$/g,
  ""
);

if (!MONGODB_URI || !CLOUD_NAME || !API_KEY || !API_SECRET) {
  console.error(
    "Missing required environment variables: MONGODB_URI, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET"
  );
  process.exit(1);
}

const DB_PATH = path.join(process.cwd(), "data", "portfolio.db");
const UPLOAD_ROOT = path.join(process.cwd(), "storage", "uploads");

if (!fs.existsSync(DB_PATH)) {
  console.error(`SQLite database not found at ${DB_PATH}`);
  process.exit(1);
}

cloudinary.config({
  cloud_name: CLOUD_NAME,
  api_key: API_KEY,
  api_secret: API_SECRET,
  secure: true,
});

function uploadLocalFile(filePath, category, originalName) {
  const ext = path.extname(filePath).toLowerCase();
  const isPdf = ext === ".pdf";
  const safeBase =
    String(originalName || path.basename(filePath))
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]+/g, "-")
      .slice(0, 48) || "asset";

  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload(
      filePath,
      {
        folder: `${ROOT_FOLDER}/${category}`,
        public_id: `migrated-${safeBase}${isPdf ? ".pdf" : ""}`,
        resource_type: isPdf ? "raw" : "image",
        overwrite: true,
        unique_filename: false,
      },
      (err, result) => {
        if (err || !result) return reject(err || new Error("Upload failed"));
        resolve(result);
      }
    );
  });
}

async function run() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGODB_URI, { bufferCommands: false });

  const { Admin } = await import("../src/models/Admin.js");
  const { Homepage } = await import("../src/models/Homepage.js");
  const { About } = await import("../src/models/About.js");
  const { Resume } = await import("../src/models/Resume.js");
  const { Skill } = await import("../src/models/Skill.js");
  const { Project } = await import("../src/models/Project.js");
  const { Achievement } = await import("../src/models/Achievement.js");
  const { WebsiteSettings } = await import("../src/models/WebsiteSettings.js");
  const { SocialLinks } = await import("../src/models/SocialLinks.js");
  const { MediaAsset } = await import("../src/models/MediaAsset.js");
  const { ContactMessage } = await import("../src/models/ContactMessage.js");

  const sqlite = new DatabaseSync(DB_PATH);

  // 1. Seed Admin safely
  const adminUser = (process.env.ADMIN_USERNAME || "admin").trim().toLowerCase();
  const adminPass = process.env.ADMIN_PASSWORD || "TusharAdmin@2026";
  const existingAdmin = await Admin.findOne({ username: adminUser });
  if (!existingAdmin) {
    await Admin.create({
      username: adminUser,
      passwordHash: await bcrypt.hash(adminPass, 12),
      role: "admin",
    });
    console.log(`Created Admin user: ${adminUser}`);
  }

  // 2. Migrate local files from storage/uploads/ to Cloudinary
  const urlMap = new Map();
  const mediaRows = sqlite.prepare("SELECT * FROM media_files").all();

  for (const row of mediaRows) {
    const prefix = "/api/uploads/";
    if (!row.public_url?.startsWith(prefix)) continue;

    const existingCloud = await MediaAsset.findOne({ legacyId: row.id }).lean();
    if (existingCloud?.cloudinaryPublicId) {
      urlMap.set(row.public_url, {
        url: existingCloud.publicUrl,
        publicId: existingCloud.cloudinaryPublicId,
      });
      continue;
    }

    const relPath = row.public_url.slice(prefix.length).replace(/^\/+/, "");
    const localFile = path.resolve(UPLOAD_ROOT, relPath);
    if (!fs.existsSync(localFile)) {
      console.warn(`Skipping missing local file: ${localFile}`);
      continue;
    }

    console.log(`Uploading ${relPath} -> Cloudinary (${ROOT_FOLDER}/${row.category})...`);
    const uploaded = await uploadLocalFile(localFile, row.category, row.original_name);
    urlMap.set(row.public_url, {
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
    });

    await MediaAsset.findOneAndUpdate(
      { legacyId: row.id },
      {
        legacyId: row.id,
        category: row.category,
        originalName: row.original_name,
        publicUrl: uploaded.secure_url,
        cloudinaryPublicId: uploaded.public_id,
        resourceType: uploaded.resource_type,
        format: uploaded.format || "",
        mimeType: row.mime_type,
        sizeBytes: uploaded.bytes || row.size_bytes,
        width: uploaded.width || 0,
        height: uploaded.height || 0,
        isActive: Boolean(row.is_active),
        storageProvider: "cloudinary",
      },
      { upsert: true, new: true }
    );
  }

  const resolveUrl = (u) => urlMap.get(u)?.url || u;
  const resolvePid = (u) => urlMap.get(u)?.publicId || "";

  // 3. Migrate site_settings
  const settingRows = sqlite.prepare("SELECT key, value_json FROM site_settings").all();
  const settings = {};
  for (const r of settingRows) {
    try {
      settings[r.key] = JSON.parse(r.value_json);
    } catch {
      settings[r.key] = {};
    }
  }

  const p = settings.personal || {};
  const hb = settings.heroBackdrop || {};
  await Homepage.findOneAndUpdate(
    { singletonKey: "default" },
    {
      singletonKey: "default",
      name: p.name || "Tushar Kanta Minz",
      shortName: p.shortName || "TUSHAR MINZ",
      headline: p.headline || "Building Digital Experiences Through Code.",
      headlineAccent: p.headlineAccent || "Through Code.",
      designation: p.designation || "",
      description: p.description || "",
      editorialNote: p.editorialNote || "",
      location: p.location || "India",
      availability: p.availability || "",
      email: p.email || "",
      profileImage: resolveUrl(p.profileImage || "/images/portrait.jpg"),
      profileImagePublicId: resolvePid(p.profileImage || ""),
      heroBackdrop: {
        enabled: hb.enabled ?? true,
        image: resolveUrl(hb.image || "/images/myImage.jpeg"),
        cloudinaryPublicId: resolvePid(hb.image || ""),
        alt: hb.alt || "Hero backdrop",
        dimOpacity: hb.dimOpacity ?? 0.44,
      },
      ctaPrimaryLabel: p.ctaPrimaryLabel || "View Projects",
      ctaSecondaryLabel: p.ctaSecondaryLabel || "Download Resume",
      sectionVisibility: settings.sectionVisibility || {
        hero: true,
        about: true,
        projects: true,
        skills: true,
        achievements: true,
        contact: true,
      },
      projectsSection: settings.projectsSection || {},
      skillsSection: settings.skillsSection || {},
      achievementsSection: settings.achievementsSection || {},
    },
    { upsert: true }
  );

  const ab = settings.about || {};
  await About.findOneAndUpdate(
    { singletonKey: "default" },
    {
      singletonKey: "default",
      eyebrow: ab.eyebrow || "01 — About Me",
      annotation: ab.annotation || "",
      heading: ab.heading || "ABOUT ME",
      image: resolveUrl(ab.image || "/images/about-visual.jpg"),
      cloudinaryPublicId: resolvePid(ab.image || ""),
      paragraphs: (ab.paragraphs || []).map((item, idx) =>
        typeof item === "string"
          ? { text: item, order: idx + 1, isPublished: true }
          : {
              text: item.text || "",
              order: item.order ?? idx + 1,
              isPublished: item.isPublished !== false,
            }
      ),
      cards: (ab.cards || []).map((c, idx) => ({
        ...c,
        order: c.order ?? idx + 1,
        isPublished: c.isPublished !== false,
      })),
      isPublished: ab.isPublished !== false,
    },
    { upsert: true }
  );

  const ws = settings.websiteSettings || {};
  await WebsiteSettings.findOneAndUpdate(
    { singletonKey: "default" },
    {
      singletonKey: "default",
      siteTitle: ws.siteTitle || `${p.name || "Tushar Kanta Minz"} — Developer Portfolio`,
      siteDescription: ws.siteDescription || p.description || "",
      keywords: ws.keywords || [],
      faviconUrl: resolveUrl(ws.faviconUrl || ""),
      ogImageUrl: resolveUrl(ws.ogImageUrl || ""),
      footerTagline:
        ws.footerTagline || settings.footer?.tagline || "Crafted with code, motion & quiet precision.",
      copyrightText: ws.copyrightText || "",
      themeAccentColor: ws.themeAccentColor || "#D6A45C",
      showParticleOverlay: ws.showParticleOverlay !== false,
      contact: settings.contact || {},
    },
    { upsert: true }
  );

  if (settings.resume?.fileUrl) {
    await Resume.updateMany({}, { $set: { isActive: false } });
    await Resume.findOneAndUpdate(
      { fileUrl: resolveUrl(settings.resume.fileUrl) },
      {
        fileUrl: resolveUrl(settings.resume.fileUrl),
        fileName: settings.resume.fileName || "Resume.pdf",
        cloudinaryPublicId: resolvePid(settings.resume.fileUrl),
        sizeBytes: settings.resume.fileSize || 0,
        isActive: true,
        uploadedAt: settings.resume.uploadedAt
          ? new Date(settings.resume.uploadedAt)
          : new Date(),
      },
      { upsert: true }
    );
  }

  // 4. Projects
  const projRows = sqlite.prepare("SELECT * FROM projects ORDER BY sort_order ASC").all();
  for (const pr of projRows) {
    await Project.findOneAndUpdate(
      { legacyId: pr.id },
      {
        legacyId: pr.id,
        indexLabel: pr.idx_label,
        title: pr.title,
        subtitle: pr.subtitle || "",
        category: pr.category || "",
        year: pr.year || "2026",
        description: pr.description || "",
        longDescription: pr.long_description || "",
        thumbnailUrl: resolveUrl(pr.image_url || ""),
        thumbnailPublicId: resolvePid(pr.image_url || ""),
        techStack: JSON.parse(pr.tech_stack_json || "[]"),
        githubUrl: pr.github_url || "",
        liveUrl: pr.live_url || "",
        highlights: JSON.parse(pr.highlights_json || "[]"),
        scale: pr.scale ?? 1,
        featured: Boolean(pr.featured),
        isPublished: pr.is_published !== 0,
        displayOrder: pr.sort_order,
      },
      { upsert: true }
    );
  }

  // 5. Skills
  const skillRows = sqlite.prepare("SELECT * FROM skills ORDER BY sort_order ASC").all();
  for (const sk of skillRows) {
    await Skill.findOneAndUpdate(
      { legacyId: sk.id },
      {
        legacyId: sk.id,
        categoryId: sk.category_id,
        categoryName: sk.category_name,
        categoryDescription: sk.category_description || "",
        name: sk.name,
        iconKey: sk.icon_key || "",
        logoUrl: resolveUrl(sk.logo_url || ""),
        cloudinaryPublicId: resolvePid(sk.logo_url || ""),
        brandColor: sk.brand_color || "#F5F3EF",
        focus: sk.focus || "",
        isPublished: sk.is_published !== 0,
        displayOrder: sk.sort_order,
      },
      { upsert: true }
    );
  }

  // 6. Achievements
  const achRows = sqlite
    .prepare("SELECT * FROM achievements ORDER BY sort_order ASC")
    .all();
  for (const ac of achRows) {
    await Achievement.findOneAndUpdate(
      { legacyId: ac.id },
      {
        legacyId: ac.id,
        title: ac.title,
        description: ac.description || "",
        organization: ac.organization || "",
        issueDate: ac.issue_date || "",
        category: ac.category || "Certificate",
        certificateUrl: resolveUrl(ac.certificate_url || ""),
        certificatePublicId: resolvePid(ac.certificate_url || ""),
        certificateType: ac.certificate_type || "",
        certificateName: ac.certificate_name || "",
        credentialUrl: ac.credential_url || "",
        isPublished: ac.is_published !== 0,
        displayOrder: ac.sort_order,
      },
      { upsert: true }
    );
  }

  // 7. SocialLinks
  if (Array.isArray(settings.socials)) {
    for (let i = 0; i < settings.socials.length; i++) {
      const s = settings.socials[i];
      const legacyId = s.id || `social-${i + 1}`;
      await SocialLinks.findOneAndUpdate(
        { legacyId },
        {
          legacyId,
          platform: (s.platform || s.id || "website").toLowerCase(),
          label: s.label || "Link",
          handle: s.handle || "",
          url: s.url || "",
          enabled: s.enabled !== false,
          displayOrder: i + 1,
        },
        { upsert: true }
      );
    }
  }

  // 8. Contact Messages
  const msgRows = sqlite.prepare("SELECT * FROM contact_messages").all();
  for (const m of msgRows) {
    await ContactMessage.findOneAndUpdate(
      { email: m.email, subject: m.subject, createdAt: new Date(m.created_at) },
      {
        name: m.name,
        email: m.email,
        subject: m.subject,
        message: m.message,
        deliveredVia: m.delivered_via || "inbox",
        isRead: Boolean(m.is_read),
      },
      { upsert: true }
    );
  }

  console.log("Migration complete!");
  console.log({
    uploadedToCloudinary: urlMap.size,
    projectsMigrated: projRows.length,
    skillsMigrated: skillRows.length,
    achievementsMigrated: achRows.length,
    messagesMigrated: msgRows.length,
  });
  console.log("Local files in storage/uploads/ and data/portfolio.db were preserved untouched.");

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
