import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { portfolioConfig } from "@/data/portfolio";
import { deleteManagedFileByUrl } from "@/lib/storage";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "portfolio.db");

const SKILL_BRAND_COLORS = {
  siC: "#A8B9CC",
  siCplusplus: "#00599C",
  siPython: "#3776AB",
  siJavascript: "#F7DF1E",
  siReact: "#61DAFB",
  siNextdotjs: "#FFFFFF",
  siTailwindcss: "#06B6D4",
  siThreedotjs: "#FFFFFF",
  siFramer: "#0055FF",
  siNodedotjs: "#5FA04E",
  siExpress: "#E5E5E5",
  siMongodb: "#47A248",
  siMysql: "#4479A1",
  siTensorflow: "#FF6F00",
  siScikitlearn: "#F7931E",
  siOpencv: "#5C3EE8",
  siGit: "#F03C2E",
  siGithub: "#FFFFFF",
  siDocker: "#2496ED",
  siLinux: "#FCC624",
  siPostgresql: "#4169E1",
  siVercel: "#FFFFFF",
};

let dbInstance = null;

function getDb() {
  if (dbInstance) return dbInstance;

  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      idx_label TEXT NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT,
      category TEXT,
      year TEXT,
      description TEXT,
      long_description TEXT,
      image_url TEXT,
      tech_stack_json TEXT NOT NULL,
      github_url TEXT,
      live_url TEXT,
      highlights_json TEXT NOT NULL,
      scale REAL NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS skills (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL,
      category_name TEXT NOT NULL,
      category_description TEXT,
      name TEXT NOT NULL,
      icon_key TEXT,
      logo_url TEXT,
      brand_color TEXT,
      focus TEXT,
      sort_order INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS achievements (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      organization TEXT,
      issue_date TEXT,
      category TEXT,
      certificate_url TEXT,
      certificate_type TEXT,
      certificate_name TEXT,
      sort_order INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS media_files (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      original_name TEXT NOT NULL,
      stored_path TEXT NOT NULL,
      public_url TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      delivered_via TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id TEXT PRIMARY KEY,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT,
      summary TEXT NOT NULL,
      actor TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  ensureColumn(db, "projects", "gallery_json", "TEXT NOT NULL DEFAULT '[]'");
  ensureColumn(db, "projects", "featured", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn(db, "projects", "is_published", "INTEGER NOT NULL DEFAULT 1");
  ensureColumn(db, "skills", "is_published", "INTEGER NOT NULL DEFAULT 1");
  ensureColumn(db, "achievements", "credential_url", "TEXT DEFAULT ''");
  ensureColumn(db, "achievements", "is_published", "INTEGER NOT NULL DEFAULT 1");
  ensureColumn(db, "media_files", "cloudinary_public_id", "TEXT DEFAULT ''");
  ensureColumn(db, "media_files", "resource_type", "TEXT DEFAULT 'image'");
  ensureColumn(db, "media_files", "storage_provider", "TEXT DEFAULT 'local'");
  ensureColumn(db, "media_files", "is_active", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn(db, "contact_messages", "is_read", "INTEGER NOT NULL DEFAULT 0");

  seedInitialData(db);
  dbInstance = db;
  return db;
}

function ensureColumn(db, table, col, definition) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.some((c) => c.name === col)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${definition};`);
  }
}

function seedInitialData(db) {
  const existing = db.prepare("SELECT COUNT(*) AS cnt FROM site_settings").get();
  if (existing && existing.cnt > 0) return;

  const now = new Date().toISOString();
  const insertSetting = db.prepare(
    "INSERT OR REPLACE INTO site_settings (key, value_json, updated_at) VALUES (?, ?, ?)"
  );

  const settingsSeed = {
    personal: {
      name: portfolioConfig.personal.name,
      headline: portfolioConfig.personal.headline,
      headlineAccent: portfolioConfig.personal.headlineAccent,
      designation: portfolioConfig.personal.designation,
      description: portfolioConfig.personal.description,
      editorialNote: portfolioConfig.personal.editorialNote || "craft, systems & curiosity",
      location: portfolioConfig.personal.location,
      availability: portfolioConfig.personal.availability,
      profileImage: portfolioConfig.personal.profileImage,
      email: portfolioConfig.personal.email,
    },
    heroBackdrop: {
      enabled: portfolioConfig.heroBackdrop?.enabled ?? true,
      image: portfolioConfig.heroBackdrop?.image || "/images/myImage.jpeg",
      alt: portfolioConfig.heroBackdrop?.alt || "Hero background image",
      dimOpacity: portfolioConfig.heroBackdrop?.dimOpacity ?? 0.44,
    },
    resume: {
      fileUrl: portfolioConfig.personal.resumePath,
      fileName: portfolioConfig.personal.resumeFileName,
      uploadedAt: now,
      fileSize: 0,
    },
    about: portfolioConfig.about,
    projectsSection: portfolioConfig.projectsSection,
    skillsSection: portfolioConfig.skillsSection,
    achievementsSection: {
      eyebrow: "04 — Recognition & Credentials",
      annotation: "milestones & certifications",
      heading: "Achievements & Certificates",
      subheading:
        "Verified milestones across internships, hackathons, technical coursework, and engineering competitions.",
    },
    contact: {
      ...portfolioConfig.contact,
      eyebrow: "05 — Dialogue",
      email: portfolioConfig.personal.email || portfolioConfig.contact.email,
    },
    socials: portfolioConfig.socials,
    footer: portfolioConfig.footer,
  };

  for (const [key, val] of Object.entries(settingsSeed)) {
    insertSetting.run(key, JSON.stringify(val), now);
  }

  const insertProject = db.prepare(`
    INSERT INTO projects (
      id, idx_label, title, subtitle, category, year, description, long_description,
      image_url, tech_stack_json, github_url, live_url, highlights_json, scale,
      sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  portfolioConfig.projects.forEach((p, idx) => {
    insertProject.run(
      p.id || crypto.randomUUID(),
      p.index || String(idx + 1).padStart(3, "0"),
      p.title,
      p.subtitle || "",
      p.category || "Engineering",
      p.year || "2026",
      p.description || "",
      p.longDescription || p.description || "",
      p.image || "/images/projects/neural-vision.jpg",
      JSON.stringify(p.techStack || []),
      p.githubUrl || "",
      p.liveUrl || "",
      JSON.stringify(p.highlights || []),
      Number(p.scale ?? 1),
      idx + 1,
      now,
      now
    );
  });

  const insertSkill = db.prepare(`
    INSERT INTO skills (
      id, category_id, category_name, category_description, name, icon_key,
      logo_url, brand_color, focus, sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let skillOrder = 1;
  portfolioConfig.skillCategories.forEach((cat) => {
    const categoryName =
      cat.id === "tools" ? "Tools and Technologies" : cat.name;
    cat.skills.forEach((sk) => {
      insertSkill.run(
        crypto.randomUUID(),
        cat.id,
        categoryName,
        cat.description || "",
        sk.name,
        sk.iconKey || "",
        "",
        SKILL_BRAND_COLORS[sk.iconKey] || "#F5F3EF",
        sk.focus || "",
        skillOrder++,
        now,
        now
      );
    });
  });

  const insertAchievement = db.prepare(`
    INSERT INTO achievements (
      id, title, description, organization, issue_date, category,
      certificate_url, certificate_type, certificate_name, sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const starterAchievements = [
    {
      id: "ach-ml-foundation",
      title: "Applied Machine Learning & Computer Vision Track",
      description:
        "Completed intensive hands-on implementation covering supervised learning, CNNs, and OpenCV real-time vision pipelines.",
      organization: "Technical Certification",
      issue_date: "2025",
      category: "Course",
      certificate_url: "",
      certificate_type: "",
      certificate_name: "",
    },
    {
      id: "ach-fullstack-sprint",
      title: "Full-Stack Web Engineering Showcase",
      description:
        "Built and deployed production-ready Next.js and RESTful backend systems with responsive dark-studio UI architecture.",
      organization: "University Tech Guild",
      issue_date: "2026",
      category: "Competition",
      certificate_url: "",
      certificate_type: "",
      certificate_name: "",
    },
  ];

  starterAchievements.forEach((a, idx) => {
    insertAchievement.run(
      a.id,
      a.title,
      a.description,
      a.organization,
      a.issue_date,
      a.category,
      a.certificate_url,
      a.certificate_type,
      a.certificate_name,
      idx + 1,
      now,
      now
    );
  });
}

function safeJsonParse(raw, fallback) {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function mapProjectRow(row) {
  return {
    id: row.id,
    index: row.idx_label,
    title: row.title,
    subtitle: row.subtitle || "",
    category: row.category || "",
    year: row.year || "",
    description: row.description || "",
    longDescription: row.long_description || "",
    image: row.image_url || "",
    gallery: safeJsonParse(row.gallery_json || "[]", []),
    techStack: safeJsonParse(row.tech_stack_json, []),
    githubUrl: row.github_url || "",
    liveUrl: row.live_url || "",
    highlights: safeJsonParse(row.highlights_json, []),
    scale: row.scale ?? 1,
    featured: Boolean(row.featured),
    isPublished: row.is_published !== 0,
    sortOrder: row.sort_order,
  };
}

function mapSkillRow(row) {
  return {
    id: row.id,
    categoryId: row.category_id,
    categoryName: row.category_name,
    categoryDescription: row.category_description || "",
    name: row.name,
    iconKey: row.icon_key || "",
    logoUrl: row.logo_url || "",
    brandColor: row.brand_color || SKILL_BRAND_COLORS[row.icon_key] || "#F5F3EF",
    focus: row.focus || "",
    isPublished: row.is_published !== 0,
    sortOrder: row.sort_order,
  };
}

function mapAchievementRow(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description || "",
    organization: row.organization || "",
    issueDate: row.issue_date || "",
    category: row.category || "Achievement",
    certificateUrl: row.certificate_url || "",
    certificateType: row.certificate_type || "",
    certificateName: row.certificate_name || "",
    credentialUrl: row.credential_url || "",
    isPublished: row.is_published !== 0,
    sortOrder: row.sort_order,
  };
}

function defaultWebsiteSettings(settings) {
  const basePersonal = settings.personal || portfolioConfig.personal;
  const baseFooter = settings.footer || portfolioConfig.footer;
  const saved = settings.websiteSettings || {};
  return {
    siteTitle:
      saved.siteTitle ||
      `${basePersonal.name || portfolioConfig.personal.name} — Developer Portfolio`,
    siteDescription:
      saved.siteDescription ||
      basePersonal.description ||
      portfolioConfig.personal.description,
    keywords: Array.isArray(saved.keywords)
      ? saved.keywords
      : [
          "Tushar Kanta Minz",
          "Software Developer",
          "Machine Learning",
          "Next.js Portfolio",
          "Creative Developer",
        ],
    faviconUrl: saved.faviconUrl || "",
    ogImageUrl: saved.ogImageUrl || "",
    footerTagline: saved.footerTagline || baseFooter.tagline || "",
    copyrightText: saved.copyrightText || "",
    themeAccentColor: saved.themeAccentColor || "#D6A45C",
    showParticleOverlay: saved.showParticleOverlay !== false,
  };
}

function defaultSectionVisibility(settings) {
  const base = {
    hero: true,
    about: true,
    projects: true,
    skills: true,
    achievements: true,
    contact: true,
  };
  return { ...base, ...(settings.sectionVisibility || {}) };
}

function buildPortfolioPayload({ includeDrafts = false } = {}) {
  const db = getDb();
  const settingRows = db.prepare("SELECT key, value_json FROM site_settings").all();
  const settings = {};
  for (const row of settingRows) {
    settings[row.key] = safeJsonParse(row.value_json, {});
  }

  const projectRows = db
    .prepare("SELECT * FROM projects ORDER BY sort_order ASC, created_at ASC")
    .all();
  const allProjects = projectRows.map(mapProjectRow);
  const projects = includeDrafts
    ? allProjects
    : allProjects.filter((p) => p.isPublished !== false);

  const skillRows = db
    .prepare("SELECT * FROM skills ORDER BY sort_order ASC, created_at ASC")
    .all();
  const allSkills = skillRows.map(mapSkillRow);
  const skills = includeDrafts
    ? allSkills
    : allSkills.filter((s) => s.isPublished !== false);

  const categoryMap = new Map();
  for (const sk of skills) {
    if (!categoryMap.has(sk.categoryId)) {
      categoryMap.set(sk.categoryId, {
        id: sk.categoryId,
        name: sk.categoryName,
        description: sk.categoryDescription,
        skills: [],
      });
    }
    categoryMap.get(sk.categoryId).skills.push(sk);
  }

  const achievementRows = db
    .prepare("SELECT * FROM achievements ORDER BY sort_order ASC, created_at ASC")
    .all();
  const allAchievements = achievementRows.map(mapAchievementRow);
  const achievements = includeDrafts
    ? allAchievements
    : allAchievements.filter((a) => a.isPublished !== false);

  const allSocials = (settings.socials || portfolioConfig.socials).map((s, idx) => ({
    ...s,
    enabled: s.enabled !== false,
    displayOrder: s.displayOrder ?? idx + 1,
  }));
  const socials = includeDrafts
    ? allSocials
    : allSocials.filter((s) => s.enabled !== false);

  const rawAbout = {
    ...portfolioConfig.about,
    image:
      settings.about?.image !== undefined
        ? settings.about.image
        : "/images/about-visual.jpg",
    isPublished: settings.about?.isPublished !== false,
    ...(settings.about || {}),
  };

  const normalizedParagraphs = (rawAbout.paragraphs || []).map((p, idx) =>
    typeof p === "string"
      ? { text: p, order: idx + 1, isPublished: true }
      : {
          text: p.text || "",
          order: p.order ?? idx + 1,
          isPublished: p.isPublished !== false,
        }
  );
  const normalizedCards = (rawAbout.cards || []).map((c, idx) => ({
    ...c,
    order: c.order ?? idx + 1,
    isPublished: c.isPublished !== false,
  }));

  const about = includeDrafts
    ? { ...rawAbout, paragraphs: normalizedParagraphs, cards: normalizedCards }
    : {
        ...rawAbout,
        paragraphs: normalizedParagraphs
          .filter((p) => p.isPublished !== false)
          .map((p) => p.text),
        cards: normalizedCards.filter((c) => c.isPublished !== false),
      };

  const websiteSettings = defaultWebsiteSettings(settings);
  const sectionVisibility = defaultSectionVisibility(settings);
  const resume = settings.resume || {
    fileUrl: portfolioConfig.personal.resumePath,
    fileName: portfolioConfig.personal.resumeFileName,
    uploadedAt: "",
    fileSize: 0,
  };

  const payload = {
    personal: {
      ctaPrimaryLabel: "View Projects",
      ctaSecondaryLabel: "Download Resume",
      ...portfolioConfig.personal,
      ...(settings.personal || {}),
    },
    heroBackdrop: settings.heroBackdrop || portfolioConfig.heroBackdrop,
    sectionVisibility,
    websiteSettings,
    resume,
    about,
    projectsSection: settings.projectsSection || portfolioConfig.projectsSection,
    projects,
    skillsSection: settings.skillsSection || portfolioConfig.skillsSection,
    skills,
    skillCategories: Array.from(categoryMap.values()),
    achievementsSection: settings.achievementsSection || {
      eyebrow: "04 — Recognition & Credentials",
      annotation: "milestones & certifications",
      heading: "Achievements & Certificates",
      subheading:
        "Verified milestones across internships, hackathons, technical coursework, and engineering competitions.",
    },
    achievements,
    contact: settings.contact || portfolioConfig.contact,
    socials,
    footer: {
      ...(settings.footer || portfolioConfig.footer),
      tagline:
        websiteSettings.footerTagline ||
        settings.footer?.tagline ||
        portfolioConfig.footer.tagline,
      copyrightText: websiteSettings.copyrightText || "",
    },
    navigation: portfolioConfig.navigation,
  };

  if (includeDrafts) {
    const mediaRows = db
      .prepare(
        "SELECT id, category, original_name AS originalName, public_url AS publicUrl, cloudinary_public_id AS cloudinaryPublicId, resource_type AS resourceType, mime_type AS mimeType, size_bytes AS sizeBytes, storage_provider AS storageProvider, is_active AS isActive, created_at AS createdAt FROM media_files ORDER BY created_at DESC"
      )
      .all();
    const activityRows = db
      .prepare(
        "SELECT id, action, entity_type AS entityType, entity_id AS entityId, summary, actor, created_at AS createdAt FROM activity_logs ORDER BY created_at DESC LIMIT 20"
      )
      .all();
    const msgStats = db
      .prepare(
        "SELECT COUNT(*) AS total, SUM(CASE WHEN is_read = 0 THEN 1 ELSE 0 END) AS unread FROM contact_messages"
      )
      .get();

    payload.mediaAssets = mediaRows.map((m) => ({
      ...m,
      isActive: Boolean(m.isActive),
    }));
    payload.activityLogs = activityRows;
    payload.overviewStats = {
      totalProjects: allProjects.length,
      publishedProjects: allProjects.filter((p) => p.isPublished !== false).length,
      draftProjects: allProjects.filter((p) => p.isPublished === false).length,
      totalSkills: allSkills.length,
      publishedSkills: allSkills.filter((s) => s.isPublished !== false).length,
      draftSkills: allSkills.filter((s) => s.isPublished === false).length,
      totalAchievements: allAchievements.length,
      publishedAchievements: allAchievements.filter((a) => a.isPublished !== false).length,
      draftAchievements: allAchievements.filter((a) => a.isPublished === false).length,
      resumeStatus: resume?.fileUrl ? "Active" : "Missing",
      resumeFileName: resume?.fileName || "",
      totalMessages: msgStats?.total || 0,
      unreadMessages: msgStats?.unread || 0,
      mediaCount: mediaRows.length,
      databaseMode: "sqlite-local",
      storageMode: "local-disk",
    };
  }

  return payload;
}

/**
 * Returns the complete dynamic portfolio payload for SSR and public APIs (published only).
 */
export function getPublicPortfolio() {
  return buildPortfolioPayload({ includeDrafts: false });
}

/**
 * Returns complete admin CMS payload including drafts, media library, stats, and activity logs.
 */
export function getAdminPortfolio() {
  return buildPortfolioPayload({ includeDrafts: true });
}

export function getSetting(key) {
  const db = getDb();
  const row = db.prepare("SELECT value_json FROM site_settings WHERE key = ?").get(key);
  return row ? safeJsonParse(row.value_json, null) : null;
}

export function updateSetting(key, value) {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    "INSERT OR REPLACE INTO site_settings (key, value_json, updated_at) VALUES (?, ?, ?)"
  ).run(key, JSON.stringify(value), now);
  return value;
}

export function recordMediaFile(meta) {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO media_files (id, category, original_name, stored_path, public_url, mime_type, size_bytes, cloudinary_public_id, resource_type, storage_provider, is_active, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    meta.id || crypto.randomUUID(),
    meta.category,
    meta.originalName,
    meta.storedPath || meta.cloudinaryPublicId || meta.publicUrl,
    meta.publicUrl,
    meta.mimeType,
    meta.sizeBytes,
    meta.cloudinaryPublicId || "",
    meta.resourceType || "image",
    meta.storageProvider || "local",
    meta.isActive ? 1 : 0,
    now
  );
  return meta;
}

export function logActivity({ action, entityType, entityId = "", summary, actor = "admin" }) {
  const db = getDb();
  db.prepare(
    `INSERT INTO activity_logs (id, action, entity_type, entity_id, summary, actor, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    action,
    entityType,
    String(entityId || ""),
    summary,
    actor,
    new Date().toISOString()
  );
}

export function removeMediaRecordAndFile(publicUrl) {
  if (!publicUrl) return;
  const db = getDb();
  db.prepare("DELETE FROM media_files WHERE public_url = ?").run(publicUrl);
  deleteManagedFileByUrl(publicUrl);
}

// --- Projects CRUD ---
export function upsertProject(input) {
  const db = getDb();
  const now = new Date().toISOString();
  const id = input.id || crypto.randomUUID();
  const existing = db.prepare("SELECT * FROM projects WHERE id = ?").get(id);

  if (existing && input.image && existing.image_url && existing.image_url !== input.image) {
    removeMediaRecordAndFile(existing.image_url);
  }

  const maxOrderRow = db.prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM projects").get();
  const sortOrder =
    input.sortOrder !== undefined
      ? Number(input.sortOrder)
      : existing
      ? existing.sort_order
      : (maxOrderRow?.m || 0) + 1;

  const idxLabel =
    input.index ||
    existing?.idx_label ||
    String(sortOrder).padStart(3, "0");

  db.prepare(`
    INSERT OR REPLACE INTO projects (
      id, idx_label, title, subtitle, category, year, description, long_description,
      image_url, gallery_json, tech_stack_json, github_url, live_url, highlights_json, scale,
      featured, is_published, sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    idxLabel,
    String(input.title || "Untitled Project").trim(),
    String(input.subtitle || "").trim(),
    String(input.category || "Engineering").trim(),
    String(input.year || "2026").trim(),
    String(input.description || "").trim(),
    String(input.longDescription || input.description || "").trim(),
    String(input.image || existing?.image_url || "/images/projects/neural-vision.jpg").trim(),
    JSON.stringify(Array.isArray(input.gallery) ? input.gallery : safeJsonParse(existing?.gallery_json || "[]", [])),
    JSON.stringify(Array.isArray(input.techStack) ? input.techStack : []),
    String(input.githubUrl || "").trim(),
    String(input.liveUrl || "").trim(),
    JSON.stringify(Array.isArray(input.highlights) ? input.highlights : []),
    Number(input.scale ?? existing?.scale ?? 1),
    input.featured !== undefined ? (input.featured ? 1 : 0) : existing?.featured ?? 0,
    input.isPublished !== undefined ? (input.isPublished ? 1 : 0) : existing?.is_published ?? 1,
    sortOrder,
    existing?.created_at || now,
    now
  );

  const saved = db.prepare("SELECT * FROM projects WHERE id = ?").get(id);
  return mapProjectRow(saved);
}

export function deleteProject(id) {
  const db = getDb();
  const existing = db.prepare("SELECT image_url FROM projects WHERE id = ?").get(id);
  if (!existing) return false;
  if (existing.image_url) removeMediaRecordAndFile(existing.image_url);
  db.prepare("DELETE FROM projects WHERE id = ?").run(id);
  return true;
}

export function reorderProjects(orderedIds) {
  const db = getDb();
  const stmt = db.prepare("UPDATE projects SET sort_order = ?, idx_label = ? WHERE id = ?");
  orderedIds.forEach((id, idx) => {
    stmt.run(idx + 1, String(idx + 1).padStart(3, "0"), id);
  });
}

// --- Skills CRUD ---
export function upsertSkill(input) {
  const db = getDb();
  const now = new Date().toISOString();
  const id = input.id || crypto.randomUUID();
  const existing = db.prepare("SELECT * FROM skills WHERE id = ?").get(id);

  if (existing && input.logoUrl !== undefined && existing.logo_url && existing.logo_url !== input.logoUrl) {
    removeMediaRecordAndFile(existing.logo_url);
  }

  const maxOrderRow = db.prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM skills").get();
  const sortOrder =
    input.sortOrder !== undefined
      ? Number(input.sortOrder)
      : existing
      ? existing.sort_order
      : (maxOrderRow?.m || 0) + 1;

  const iconKey = String(input.iconKey ?? existing?.icon_key ?? "").trim();
  const brandColor = String(
    input.brandColor || SKILL_BRAND_COLORS[iconKey] || existing?.brand_color || "#F5F3EF"
  ).trim();

  db.prepare(`
    INSERT OR REPLACE INTO skills (
      id, category_id, category_name, category_description, name, icon_key,
      logo_url, brand_color, focus, is_published, sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(input.categoryId || "tools").trim(),
    String(input.categoryName || "Tools and Technologies").trim(),
    String(input.categoryDescription || "").trim(),
    String(input.name || "Untitled Skill").trim(),
    iconKey,
    String(input.logoUrl ?? existing?.logo_url ?? "").trim(),
    brandColor,
    String(input.focus || "").trim(),
    input.isPublished !== undefined ? (input.isPublished ? 1 : 0) : existing?.is_published ?? 1,
    sortOrder,
    existing?.created_at || now,
    now
  );

  const saved = db.prepare("SELECT * FROM skills WHERE id = ?").get(id);
  return mapSkillRow(saved);
}

export function deleteSkill(id) {
  const db = getDb();
  const existing = db.prepare("SELECT logo_url FROM skills WHERE id = ?").get(id);
  if (!existing) return false;
  if (existing.logo_url) removeMediaRecordAndFile(existing.logo_url);
  db.prepare("DELETE FROM skills WHERE id = ?").run(id);
  return true;
}

export function reorderSkills(orderedIds) {
  const db = getDb();
  const stmt = db.prepare("UPDATE skills SET sort_order = ? WHERE id = ?");
  orderedIds.forEach((id, idx) => {
    stmt.run(idx + 1, id);
  });
}

// --- Achievements CRUD ---
export function upsertAchievement(input) {
  const db = getDb();
  const now = new Date().toISOString();
  const id = input.id || crypto.randomUUID();
  const existing = db.prepare("SELECT * FROM achievements WHERE id = ?").get(id);

  if (
    existing &&
    input.certificateUrl !== undefined &&
    existing.certificate_url &&
    existing.certificate_url !== input.certificateUrl
  ) {
    removeMediaRecordAndFile(existing.certificate_url);
  }

  const maxOrderRow = db
    .prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM achievements")
    .get();
  const sortOrder =
    input.sortOrder !== undefined
      ? Number(input.sortOrder)
      : existing
      ? existing.sort_order
      : (maxOrderRow?.m || 0) + 1;

  db.prepare(`
    INSERT OR REPLACE INTO achievements (
      id, title, description, organization, issue_date, category,
      certificate_url, certificate_type, certificate_name, credential_url, is_published, sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(input.title || "Untitled Achievement").trim(),
    String(input.description || "").trim(),
    String(input.organization || "").trim(),
    String(input.issueDate || "").trim(),
    String(input.category || "Achievement").trim(),
    String(input.certificateUrl ?? existing?.certificate_url ?? "").trim(),
    String(input.certificateType ?? existing?.certificate_type ?? "").trim(),
    String(input.certificateName ?? existing?.certificate_name ?? "").trim(),
    String(input.credentialUrl ?? existing?.credential_url ?? "").trim(),
    input.isPublished !== undefined ? (input.isPublished ? 1 : 0) : existing?.is_published ?? 1,
    sortOrder,
    existing?.created_at || now,
    now
  );

  const saved = db.prepare("SELECT * FROM achievements WHERE id = ?").get(id);
  return mapAchievementRow(saved);
}

export function deleteAchievement(id) {
  const db = getDb();
  const existing = db.prepare("SELECT certificate_url FROM achievements WHERE id = ?").get(id);
  if (!existing) return false;
  if (existing.certificate_url) removeMediaRecordAndFile(existing.certificate_url);
  db.prepare("DELETE FROM achievements WHERE id = ?").run(id);
  return true;
}

export function reorderAchievements(orderedIds) {
  const db = getDb();
  const stmt = db.prepare("UPDATE achievements SET sort_order = ? WHERE id = ?");
  orderedIds.forEach((id, idx) => {
    stmt.run(idx + 1, id);
  });
}

// --- Contact Messages Inbox ---
export function saveContactMessage({ name, email, subject, message, deliveredVia }) {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO contact_messages (id, name, email, subject, message, delivered_via, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, name, email, subject, message, deliveredVia || "inbox", now);
  return { id, name, email, subject, message, deliveredVia: deliveredVia || "inbox", createdAt: now };
}

export function getContactMessages() {
  const db = getDb();
  return db
    .prepare(
      "SELECT id, name, email, subject, message, delivered_via AS deliveredVia, is_read AS isRead, created_at AS createdAt FROM contact_messages ORDER BY created_at DESC"
    )
    .all()
    .map((m) => ({ ...m, isRead: Boolean(m.isRead) }));
}

export function markContactMessageRead(id) {
  const db = getDb();
  db.prepare("UPDATE contact_messages SET is_read = 1 WHERE id = ?").run(id);
}

export function deleteContactMessage(id) {
  const db = getDb();
  db.prepare("DELETE FROM contact_messages WHERE id = ?").run(id);
}

export function setActiveMediaAssetSqlite(id, category) {
  const db = getDb();
  const asset = db.prepare("SELECT * FROM media_files WHERE id = ?").get(id);
  if (!asset) return null;

  db.prepare("UPDATE media_files SET is_active = 0 WHERE category = ?").run(
    category || asset.category
  );
  db.prepare("UPDATE media_files SET is_active = 1 WHERE id = ?").run(id);

  if ((category || asset.category) === "backgrounds") {
    const curr = getSetting("heroBackdrop") || portfolioConfig.heroBackdrop;
    updateSetting("heroBackdrop", { ...curr, image: asset.public_url, enabled: true });
  } else if ((category || asset.category) === "portraits") {
    const curr = getSetting("personal") || portfolioConfig.personal;
    updateSetting("personal", { ...curr, profileImage: asset.public_url });
  } else if ((category || asset.category) === "about") {
    const curr = getSetting("about") || portfolioConfig.about;
    updateSetting("about", { ...curr, image: asset.public_url });
  }

  return asset;
}

export function deleteMediaAssetByIdSqlite(id) {
  const db = getDb();
  const asset = db.prepare("SELECT * FROM media_files WHERE id = ?").get(id);
  if (!asset) return null;
  removeMediaRecordAndFile(asset.public_url);
  return asset;
}
