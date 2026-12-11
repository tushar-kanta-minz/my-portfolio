import { revalidatePath } from "next/cache";
import { portfolioConfig } from "@/data/portfolio";
import { ensureMongoAdmin } from "@/lib/auth";
import { deleteManagedAsset, isCloudinaryConfigured } from "@/lib/cloudinary";
import * as sqlite from "@/lib/db";
import { connectMongo, isMongoConfigured } from "@/lib/mongodb";
import { About } from "@/models/About";
import { Achievement } from "@/models/Achievement";
import { ActivityLog } from "@/models/ActivityLog";
import { ContactMessage } from "@/models/ContactMessage";
import { Homepage } from "@/models/Homepage";
import { MediaAsset } from "@/models/MediaAsset";
import { Project } from "@/models/Project";
import { Resume } from "@/models/Resume";
import { Skill } from "@/models/Skill";
import { SocialLinks } from "@/models/SocialLinks";
import { WebsiteSettings } from "@/models/WebsiteSettings";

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

function safeRevalidate() {
  try {
    revalidatePath("/");
    revalidatePath("/admin");
  } catch {
    // Ignore outside Next.js request lifecycle (e.g. CLI scripts)
  }
}

function assertPersistenceAvailable() {
  if (!isMongoConfigured() && process.env.VERCEL === "1") {
    throw new Error(
      "MONGODB_URI must be configured when running on Vercel."
    );
  }
}

async function seedMongoIfEmpty() {
  await connectMongo();
  await ensureMongoAdmin();

  const existingHomepage = await Homepage.findOne({ singletonKey: "default" }).lean();
  if (existingHomepage) return;

  await Homepage.create({
    singletonKey: "default",
    name: portfolioConfig.personal.name,
    shortName: portfolioConfig.personal.shortName || "TUSHAR MINZ",
    headline: portfolioConfig.personal.headline,
    headlineAccent: portfolioConfig.personal.headlineAccent,
    designation: portfolioConfig.personal.designation,
    description: portfolioConfig.personal.description,
    editorialNote: portfolioConfig.personal.editorialNote || "",
    location: portfolioConfig.personal.location,
    availability: portfolioConfig.personal.availability,
    email: portfolioConfig.personal.email,
    profileImage: portfolioConfig.personal.profileImage,
    heroBackdrop: {
      enabled: portfolioConfig.heroBackdrop?.enabled ?? true,
      image: portfolioConfig.heroBackdrop?.image || "/images/myImage.jpeg",
      alt: portfolioConfig.heroBackdrop?.alt || "Hero backdrop",
      dimOpacity: portfolioConfig.heroBackdrop?.dimOpacity ?? 0.44,
    },
    ctaPrimaryLabel: "View Projects",
    ctaSecondaryLabel: "Download Resume",
    sectionVisibility: {
      hero: true,
      about: true,
      projects: true,
      skills: true,
      achievements: true,
      contact: true,
    },
    projectsSection: portfolioConfig.projectsSection,
    skillsSection: portfolioConfig.skillsSection,
    achievementsSection: {
      eyebrow: "04 — Recognition & Credentials",
      annotation: "milestones & certifications",
      heading: "Achievements & Certificates",
      subheading:
        "Verified milestones across internships, hackathons, technical coursework, and engineering competitions.",
    },
  });

  await About.create({
    singletonKey: "default",
    eyebrow: portfolioConfig.about.eyebrow,
    annotation: portfolioConfig.about.annotation,
    heading: portfolioConfig.about.heading,
    image: portfolioConfig.about.image || "/images/about-visual.jpg",
    paragraphs: (portfolioConfig.about.paragraphs || []).map((text, idx) => ({
      text,
      order: idx + 1,
      isPublished: true,
    })),
    cards: (portfolioConfig.about.cards || []).map((c, idx) => ({
      ...c,
      order: idx + 1,
      isPublished: true,
    })),
    isPublished: true,
  });

  await WebsiteSettings.create({
    singletonKey: "default",
    siteTitle: `${portfolioConfig.personal.name} — Developer Portfolio`,
    siteDescription: portfolioConfig.personal.description,
    footerTagline: portfolioConfig.footer.tagline,
    themeAccentColor: "#D6A45C",
    showParticleOverlay: true,
    contact: {
      ...portfolioConfig.contact,
      eyebrow: "05 — Dialogue",
      email: portfolioConfig.personal.email || portfolioConfig.contact.email,
    },
  });

  if (portfolioConfig.personal.resumePath) {
    await Resume.create({
      fileUrl: portfolioConfig.personal.resumePath,
      fileName: portfolioConfig.personal.resumeFileName,
      isActive: true,
    });
  }

  for (let i = 0; i < (portfolioConfig.projects || []).length; i++) {
    const p = portfolioConfig.projects[i];
    await Project.create({
      legacyId: p.id,
      indexLabel: p.index || String(i + 1).padStart(3, "0"),
      title: p.title,
      subtitle: p.subtitle || "",
      category: p.category || "Engineering",
      year: p.year || "2026",
      description: p.description || "",
      longDescription: p.longDescription || p.description || "",
      thumbnailUrl: p.image || "/images/projects/neural-vision.jpg",
      techStack: p.techStack || [],
      githubUrl: p.githubUrl || "",
      liveUrl: p.liveUrl || "",
      highlights: p.highlights || [],
      scale: Number(p.scale ?? 1),
      featured: i < 2,
      displayOrder: i + 1,
      isPublished: true,
    });
  }

  let skillOrder = 1;
  for (const cat of portfolioConfig.skillCategories || []) {
    const catName = cat.id === "tools" ? "Tools and Technologies" : cat.name;
    for (const sk of cat.skills || []) {
      await Skill.create({
        categoryId: cat.id,
        categoryName: catName,
        categoryDescription: cat.description || "",
        name: sk.name,
        iconKey: sk.iconKey || "",
        brandColor: SKILL_BRAND_COLORS[sk.iconKey] || "#F5F3EF",
        focus: sk.focus || "",
        displayOrder: skillOrder++,
        isPublished: true,
      });
    }
  }

  for (let i = 0; i < (portfolioConfig.socials || []).length; i++) {
    const s = portfolioConfig.socials[i];
    await SocialLinks.create({
      legacyId: s.id,
      platform: s.id,
      label: s.label,
      handle: s.handle || "",
      url: s.url || "",
      enabled: true,
      displayOrder: i + 1,
    });
  }
}

async function logMongoActivity({ action, entityType, entityId = "", summary, actor = "admin" }) {
  try {
    await ActivityLog.create({
      action,
      entityType,
      entityId: String(entityId || ""),
      summary,
      actor,
    });
  } catch {
    // Non-fatal logging error
  }
}

function mapMongoProject(doc) {
  return {
    id: String(doc._id),
    index: doc.indexLabel || "001",
    title: doc.title,
    subtitle: doc.subtitle || "",
    category: doc.category || "",
    year: doc.year || "",
    description: doc.description || "",
    longDescription: doc.longDescription || "",
    image: doc.thumbnailUrl || "",
    thumbnailPublicId: doc.thumbnailPublicId || "",
    gallery: (doc.gallery || []).map((g) => ({
      url: g.url,
      publicId: g.publicId || "",
      caption: g.caption || "",
    })),
    techStack: doc.techStack || [],
    githubUrl: doc.githubUrl || "",
    liveUrl: doc.liveUrl || "",
    highlights: doc.highlights || [],
    scale: doc.scale ?? 1,
    featured: Boolean(doc.featured),
    isPublished: doc.isPublished !== false,
    sortOrder: doc.displayOrder ?? 1,
  };
}

function mapMongoSkill(doc) {
  return {
    id: String(doc._id),
    categoryId: doc.categoryId,
    categoryName: doc.categoryName,
    categoryDescription: doc.categoryDescription || "",
    name: doc.name,
    iconKey: doc.iconKey || "",
    logoUrl: doc.logoUrl || "",
    cloudinaryPublicId: doc.cloudinaryPublicId || "",
    brandColor: doc.brandColor || SKILL_BRAND_COLORS[doc.iconKey] || "#F5F3EF",
    focus: doc.focus || "",
    isPublished: doc.isPublished !== false,
    sortOrder: doc.displayOrder ?? 1,
  };
}

function mapMongoAchievement(doc) {
  return {
    id: String(doc._id),
    title: doc.title,
    description: doc.description || "",
    organization: doc.organization || "",
    issueDate: doc.issueDate || "",
    category: doc.category || "Achievement",
    certificateUrl: doc.certificateUrl || "",
    certificatePublicId: doc.certificatePublicId || "",
    certificateType: doc.certificateType || "",
    certificateName: doc.certificateName || "",
    credentialUrl: doc.credentialUrl || "",
    isPublished: doc.isPublished !== false,
    sortOrder: doc.displayOrder ?? 1,
  };
}

async function buildMongoPortfolio({ includeDrafts = false } = {}) {
  await seedMongoIfEmpty();

  const [
    homepage,
    aboutDoc,
    settingsDoc,
    activeResume,
    projectDocs,
    skillDocs,
    achievementDocs,
    socialDocs,
  ] = await Promise.all([
    Homepage.findOne({ singletonKey: "default" }).lean(),
    About.findOne({ singletonKey: "default" }).lean(),
    WebsiteSettings.findOne({ singletonKey: "default" }).lean(),
    Resume.findOne({ isActive: true }).sort({ uploadedAt: -1, createdAt: -1 }).lean(),
    Project.find(includeDrafts ? {} : { isPublished: true })
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean(),
    Skill.find(includeDrafts ? {} : { isPublished: true })
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean(),
    Achievement.find(includeDrafts ? {} : { isPublished: true })
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean(),
    SocialLinks.find(includeDrafts ? {} : { enabled: true })
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean(),
  ]);

  const projects = projectDocs.map(mapMongoProject);
  const skills = skillDocs.map(mapMongoSkill);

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

  const achievements = achievementDocs.map(mapMongoAchievement);
  const socials = socialDocs.map((s) => ({
    dbId: String(s._id),
    id: s.platform,
    platform: s.platform,
    label: s.label,
    handle: s.handle || "",
    url: s.url || "",
    enabled: s.enabled !== false,
    displayOrder: s.displayOrder ?? 1,
  }));

  const rawParagraphs = (aboutDoc?.paragraphs || []).map((p, idx) => ({
    text: p.text || "",
    order: p.order ?? idx + 1,
    isPublished: p.isPublished !== false,
  }));
  const rawCards = (aboutDoc?.cards || []).map((c, idx) => ({
    label: c.label || "",
    title: c.title || "",
    detail: c.detail || "",
    note: c.note || "",
    order: c.order ?? idx + 1,
    isPublished: c.isPublished !== false,
  }));

  const about = {
    eyebrow: aboutDoc?.eyebrow || portfolioConfig.about.eyebrow,
    annotation: aboutDoc?.annotation || portfolioConfig.about.annotation,
    heading: aboutDoc?.heading || portfolioConfig.about.heading,
    image: aboutDoc?.image ?? "/images/about-visual.jpg",
    cloudinaryPublicId: aboutDoc?.cloudinaryPublicId || "",
    educationSummary: aboutDoc?.educationSummary || "",
    isPublished: aboutDoc?.isPublished !== false,
    paragraphs: includeDrafts
      ? rawParagraphs
      : rawParagraphs
          .sort((a, b) => a.order - b.order)
          .filter((p) => p.isPublished !== false)
          .map((p) => p.text),
    cards: includeDrafts
      ? rawCards
      : rawCards
          .sort((a, b) => a.order - b.order)
          .filter((c) => c.isPublished !== false),
  };

  const websiteSettings = {
    siteTitle:
      settingsDoc?.siteTitle || `${homepage?.name || portfolioConfig.personal.name} — Developer Portfolio`,
    siteDescription: settingsDoc?.siteDescription || portfolioConfig.personal.description,
    keywords: settingsDoc?.keywords || [],
    faviconUrl: settingsDoc?.faviconUrl || "",
    ogImageUrl: settingsDoc?.ogImageUrl || "",
    footerTagline: settingsDoc?.footerTagline || portfolioConfig.footer.tagline,
    copyrightText: settingsDoc?.copyrightText || "",
    themeAccentColor: settingsDoc?.themeAccentColor || "#D6A45C",
    showParticleOverlay: settingsDoc?.showParticleOverlay !== false,
  };

  const resume = activeResume
    ? {
        id: String(activeResume._id),
        fileUrl: activeResume.fileUrl,
        fileName: activeResume.fileName,
        cloudinaryPublicId: activeResume.cloudinaryPublicId || "",
        uploadedAt: activeResume.uploadedAt
          ? new Date(activeResume.uploadedAt).toISOString()
          : "",
        fileSize: activeResume.sizeBytes || 0,
      }
    : {
        fileUrl: portfolioConfig.personal.resumePath,
        fileName: portfolioConfig.personal.resumeFileName,
        uploadedAt: "",
        fileSize: 0,
      };

  const payload = {
    personal: {
      name: homepage?.name || portfolioConfig.personal.name,
      shortName: homepage?.shortName || portfolioConfig.personal.shortName,
      headline: homepage?.headline || portfolioConfig.personal.headline,
      headlineAccent: homepage?.headlineAccent || portfolioConfig.personal.headlineAccent,
      designation: homepage?.designation || portfolioConfig.personal.designation,
      description: homepage?.description || portfolioConfig.personal.description,
      editorialNote: homepage?.editorialNote || "",
      location: homepage?.location || portfolioConfig.personal.location,
      availability: homepage?.availability || portfolioConfig.personal.availability,
      email: homepage?.email || portfolioConfig.personal.email,
      profileImage: homepage?.profileImage || portfolioConfig.personal.profileImage,
      ctaPrimaryLabel: homepage?.ctaPrimaryLabel || "View Projects",
      ctaSecondaryLabel: homepage?.ctaSecondaryLabel || "Download Resume",
    },
    heroBackdrop: {
      enabled: homepage?.heroBackdrop?.enabled ?? true,
      image: homepage?.heroBackdrop?.image ?? "/images/myImage.jpeg",
      alt: homepage?.heroBackdrop?.alt || "Hero background image",
      dimOpacity: homepage?.heroBackdrop?.dimOpacity ?? 0.44,
    },
    sectionVisibility: {
      hero: homepage?.sectionVisibility?.hero !== false,
      about: homepage?.sectionVisibility?.about !== false,
      projects: homepage?.sectionVisibility?.projects !== false,
      skills: homepage?.sectionVisibility?.skills !== false,
      achievements: homepage?.sectionVisibility?.achievements !== false,
      contact: homepage?.sectionVisibility?.contact !== false,
    },
    websiteSettings,
    resume,
    about,
    projectsSection: homepage?.projectsSection || portfolioConfig.projectsSection,
    projects,
    skillsSection: homepage?.skillsSection || portfolioConfig.skillsSection,
    skills,
    skillCategories: Array.from(categoryMap.values()),
    achievementsSection: homepage?.achievementsSection || {
      eyebrow: "04 — Recognition & Credentials",
      annotation: "milestones & certifications",
      heading: "Achievements & Certificates",
      subheading:
        "Verified milestones across internships, hackathons, technical coursework, and engineering competitions.",
    },
    achievements,
    contact: settingsDoc?.contact || portfolioConfig.contact,
    socials,
    footer: {
      tagline: websiteSettings.footerTagline || portfolioConfig.footer.tagline,
      copyrightText: websiteSettings.copyrightText || "",
      techNote: portfolioConfig.footer.techNote,
    },
    navigation: portfolioConfig.navigation,
  };

  if (includeDrafts) {
    const [mediaDocs, activityDocs, totalMsgs, unreadMsgs] = await Promise.all([
      MediaAsset.find().sort({ createdAt: -1 }).lean(),
      ActivityLog.find().sort({ createdAt: -1 }).limit(20).lean(),
      ContactMessage.countDocuments(),
      ContactMessage.countDocuments({ isRead: false }),
    ]);

    payload.mediaAssets = mediaDocs.map((m) => ({
      id: String(m._id),
      category: m.category,
      originalName: m.originalName,
      publicUrl: m.publicUrl,
      cloudinaryPublicId: m.cloudinaryPublicId || "",
      resourceType: m.resourceType || "image",
      mimeType: m.mimeType,
      sizeBytes: m.sizeBytes || 0,
      isActive: Boolean(m.isActive),
      storageProvider: m.storageProvider || "cloudinary",
      createdAt: m.createdAt ? new Date(m.createdAt).toISOString() : "",
    }));

    payload.activityLogs = activityDocs.map((a) => ({
      id: String(a._id),
      action: a.action,
      entityType: a.entityType,
      entityId: a.entityId || "",
      summary: a.summary,
      actor: a.actor || "admin",
      createdAt: a.createdAt ? new Date(a.createdAt).toISOString() : "",
    }));

    payload.overviewStats = {
      totalProjects: projects.length,
      publishedProjects: projects.filter((p) => p.isPublished !== false).length,
      draftProjects: projects.filter((p) => p.isPublished === false).length,
      totalSkills: skills.length,
      publishedSkills: skills.filter((s) => s.isPublished !== false).length,
      draftSkills: skills.filter((s) => s.isPublished === false).length,
      totalAchievements: achievements.length,
      publishedAchievements: achievements.filter((a) => a.isPublished !== false).length,
      draftAchievements: achievements.filter((a) => a.isPublished === false).length,
      resumeStatus: activeResume?.fileUrl ? "Active" : "Missing",
      resumeFileName: activeResume?.fileName || "",
      totalMessages: totalMsgs,
      unreadMessages: unreadMsgs,
      mediaCount: mediaDocs.length,
      databaseMode: "mongodb-atlas",
      storageMode: isCloudinaryConfigured() ? "cloudinary" : "local-disk",
    };
  }

  return payload;
}

export async function getPublicCmsPortfolio() {
  assertPersistenceAvailable();
  if (isMongoConfigured()) {
    return buildMongoPortfolio({ includeDrafts: false });
  }
  return sqlite.getPublicPortfolio();
}

export async function getAdminCmsPortfolio() {
  assertPersistenceAvailable();
  if (isMongoConfigured()) {
    return buildMongoPortfolio({ includeDrafts: true });
  }
  return sqlite.getAdminPortfolio();
}

export async function updateCmsSection(key, value, actor = "admin") {
  assertPersistenceAvailable();

  if (!isMongoConfigured()) {
    const prev = sqlite.getSetting(key);
    if (key === "heroBackdrop" && prev?.image && value?.image !== prev.image) {
      sqlite.removeMediaRecordAndFile(prev.image);
    }
    if (key === "personal" && prev?.profileImage && value?.profileImage !== prev.profileImage) {
      sqlite.removeMediaRecordAndFile(prev.profileImage);
    }
    if (key === "about" && prev?.image && value?.image !== prev.image) {
      sqlite.removeMediaRecordAndFile(prev.image);
    }
    if (key === "resume" && prev?.fileUrl && value?.fileUrl !== prev.fileUrl) {
      sqlite.removeMediaRecordAndFile(prev.fileUrl);
    }
    const updated = sqlite.updateSetting(key, value);
    if (key === "websiteSettings") {
      const prevFooter = sqlite.getSetting("footer") || {};
      sqlite.updateSetting("footer", {
        ...prevFooter,
        tagline: value.footerTagline ?? prevFooter.tagline,
      });
    }
    sqlite.logActivity({
      action: "update",
      entityType: key,
      summary: `Updated ${key} configuration`,
      actor,
    });
    safeRevalidate();
    return updated;
  }

  await seedMongoIfEmpty();

  if (key === "personal") {
    const doc = await Homepage.findOne({ singletonKey: "default" });
    if (doc.profileImage && value.profileImage !== undefined && doc.profileImage !== value.profileImage) {
      const oldMedia = await MediaAsset.findOne({ publicUrl: doc.profileImage });
      if (oldMedia) {
        await deleteManagedAsset(oldMedia);
        await MediaAsset.deleteOne({ _id: oldMedia._id });
      }
    }
    Object.assign(doc, {
      name: value.name ?? doc.name,
      shortName: value.shortName ?? doc.shortName,
      headline: value.headline ?? doc.headline,
      headlineAccent: value.headlineAccent ?? doc.headlineAccent,
      designation: value.designation ?? doc.designation,
      description: value.description ?? doc.description,
      editorialNote: value.editorialNote ?? doc.editorialNote,
      location: value.location ?? doc.location,
      availability: value.availability ?? doc.availability,
      email: value.email ?? doc.email,
      profileImage: value.profileImage ?? doc.profileImage,
      ctaPrimaryLabel: value.ctaPrimaryLabel ?? doc.ctaPrimaryLabel,
      ctaSecondaryLabel: value.ctaSecondaryLabel ?? doc.ctaSecondaryLabel,
    });
    await doc.save();
  } else if (key === "heroBackdrop") {
    const doc = await Homepage.findOne({ singletonKey: "default" });
    if (doc.heroBackdrop?.image && value.image !== undefined && doc.heroBackdrop.image !== value.image) {
      const oldMedia = await MediaAsset.findOne({ publicUrl: doc.heroBackdrop.image });
      if (oldMedia) {
        await deleteManagedAsset(oldMedia);
        await MediaAsset.deleteOne({ _id: oldMedia._id });
      }
    }
    doc.heroBackdrop = {
      enabled: Boolean(value.enabled),
      image: value.image || "",
      cloudinaryPublicId: value.cloudinaryPublicId || doc.heroBackdrop?.cloudinaryPublicId || "",
      alt: value.alt || "Portfolio hero backdrop",
      dimOpacity: Number(value.dimOpacity ?? 0.44),
    };
    await doc.save();
  } else if (key === "sectionVisibility") {
    await Homepage.updateOne(
      { singletonKey: "default" },
      { $set: { sectionVisibility: value } }
    );
  } else if (
    key === "projectsSection" ||
    key === "skillsSection" ||
    key === "achievementsSection"
  ) {
    await Homepage.updateOne({ singletonKey: "default" }, { $set: { [key]: value } });
  } else if (key === "about") {
    const doc = await About.findOne({ singletonKey: "default" });
    if (doc.image && value.image !== undefined && doc.image !== value.image) {
      const oldMedia = await MediaAsset.findOne({ publicUrl: doc.image });
      if (oldMedia) {
        await deleteManagedAsset(oldMedia);
        await MediaAsset.deleteOne({ _id: oldMedia._id });
      }
    }
    const paragraphs = (value.paragraphs || []).map((p, idx) =>
      typeof p === "string"
        ? { text: p, order: idx + 1, isPublished: true }
        : {
            text: String(p.text || "").trim(),
            order: Number(p.order ?? idx + 1),
            isPublished: p.isPublished !== false,
          }
    );
    const cards = (value.cards || []).map((c, idx) => ({
      label: String(c.label || "").trim(),
      title: String(c.title || "").trim(),
      detail: String(c.detail || "").trim(),
      note: String(c.note || "").trim(),
      order: Number(c.order ?? idx + 1),
      isPublished: c.isPublished !== false,
    }));
    doc.eyebrow = value.eyebrow ?? doc.eyebrow;
    doc.annotation = value.annotation ?? doc.annotation;
    doc.heading = value.heading ?? doc.heading;
    doc.image = value.image !== undefined ? value.image : doc.image;
    doc.educationSummary = value.educationSummary ?? doc.educationSummary;
    doc.isPublished = value.isPublished !== false;
    doc.paragraphs = paragraphs.filter((p) => p.text);
    doc.cards = cards.filter((c) => c.label || c.title);
    await doc.save();
  } else if (key === "resume") {
    const prevActive = await Resume.find({ isActive: true });
    for (const r of prevActive) {
      if (r.fileUrl && r.fileUrl !== value.fileUrl) {
        const media = await MediaAsset.findOne({ publicUrl: r.fileUrl });
        if (media) {
          await deleteManagedAsset(media);
          await MediaAsset.deleteOne({ _id: media._id });
        }
      }
    }
    await Resume.updateMany({}, { $set: { isActive: false } });
    if (value?.fileUrl) {
      await Resume.create({
        fileUrl: value.fileUrl,
        fileName: value.fileName || "Resume.pdf",
        cloudinaryPublicId: value.cloudinaryPublicId || "",
        sizeBytes: Number(value.fileSize || 0),
        isActive: true,
        uploadedAt: value.uploadedAt ? new Date(value.uploadedAt) : new Date(),
      });
    }
  } else if (key === "websiteSettings") {
    const doc = await WebsiteSettings.findOne({ singletonKey: "default" });
    Object.assign(doc, {
      siteTitle: value.siteTitle ?? doc.siteTitle,
      siteDescription: value.siteDescription ?? doc.siteDescription,
      keywords: Array.isArray(value.keywords) ? value.keywords : doc.keywords,
      faviconUrl: value.faviconUrl !== undefined ? value.faviconUrl : doc.faviconUrl,
      ogImageUrl: value.ogImageUrl !== undefined ? value.ogImageUrl : doc.ogImageUrl,
      footerTagline: value.footerTagline ?? doc.footerTagline,
      copyrightText: value.copyrightText ?? doc.copyrightText,
      themeAccentColor: value.themeAccentColor ?? doc.themeAccentColor,
      showParticleOverlay:
        value.showParticleOverlay !== undefined
          ? Boolean(value.showParticleOverlay)
          : doc.showParticleOverlay,
    });
    await doc.save();
  } else if (key === "contact") {
    await WebsiteSettings.updateOne(
      { singletonKey: "default" },
      { $set: { contact: value } }
    );
  } else if (key === "footer") {
    await WebsiteSettings.updateOne(
      { singletonKey: "default" },
      {
        $set: {
          footerTagline: value.tagline || "",
          copyrightText: value.copyrightText || "",
        },
      }
    );
  } else if (key === "socials") {
    await SocialLinks.deleteMany({});
    const docs = (Array.isArray(value) ? value : []).map((s, idx) => ({
      platform: String(s.platform || s.id || "website").toLowerCase().trim(),
      label: String(s.label || s.platform || "Link").trim(),
      handle: String(s.handle || "").trim(),
      url: String(s.url || "").trim(),
      enabled: s.enabled !== false,
      displayOrder: idx + 1,
    }));
    if (docs.length) await SocialLinks.insertMany(docs);
  }

  await logMongoActivity({
    action: "update",
    entityType: key,
    summary: `Updated ${key} configuration`,
    actor,
  });
  safeRevalidate();
  return value;
}

export async function recordCmsMediaAsset(meta) {
  assertPersistenceAvailable();
  if (!isMongoConfigured()) {
    return sqlite.recordMediaFile(meta);
  }
  await connectMongo();
  const doc = await MediaAsset.create({
    category: meta.category,
    originalName: meta.originalName,
    publicUrl: meta.publicUrl,
    cloudinaryPublicId: meta.cloudinaryPublicId || "",
    resourceType: meta.resourceType || "image",
    format: meta.format || "",
    mimeType: meta.mimeType,
    sizeBytes: meta.sizeBytes || 0,
    width: meta.width || 0,
    height: meta.height || 0,
    isActive: Boolean(meta.isActive),
    storageProvider: meta.storageProvider || "cloudinary",
  });
  await logMongoActivity({
    action: "upload",
    entityType: "media",
    entityId: String(doc._id),
    summary: `Uploaded ${meta.originalName} (${meta.category})`,
  });
  return { ...meta, id: String(doc._id) };
}

export async function setActiveCmsMediaAsset(id, category) {
  assertPersistenceAvailable();
  if (!isMongoConfigured()) {
    const res = sqlite.setActiveMediaAssetSqlite(id, category);
    if (res) {
      sqlite.logActivity({
        action: "activate",
        entityType: "media",
        entityId: id,
        summary: `Activated ${res.original_name} for ${category || res.category}`,
      });
      safeRevalidate();
    }
    return res;
  }
  await seedMongoIfEmpty();
  const asset = await MediaAsset.findById(id);
  if (!asset) return null;

  const targetCat = category || asset.category;
  await MediaAsset.updateMany({ category: targetCat }, { $set: { isActive: false } });
  asset.isActive = true;
  await asset.save();

  if (targetCat === "backgrounds") {
    const doc = await Homepage.findOne({ singletonKey: "default" });
    doc.heroBackdrop = {
      ...(doc.heroBackdrop || {}),
      enabled: true,
      image: asset.publicUrl,
      cloudinaryPublicId: asset.cloudinaryPublicId || "",
    };
    await doc.save();
  } else if (targetCat === "portraits") {
    await Homepage.updateOne(
      { singletonKey: "default" },
      {
        $set: {
          profileImage: asset.publicUrl,
          profileImagePublicId: asset.cloudinaryPublicId || "",
        },
      }
    );
  } else if (targetCat === "about") {
    await About.updateOne(
      { singletonKey: "default" },
      {
        $set: {
          image: asset.publicUrl,
          cloudinaryPublicId: asset.cloudinaryPublicId || "",
        },
      }
    );
  }

  await logMongoActivity({
    action: "activate",
    entityType: "media",
    entityId: String(asset._id),
    summary: `Set active ${targetCat} image: ${asset.originalName}`,
  });
  safeRevalidate();
  return { id: String(asset._id), publicUrl: asset.publicUrl, category: targetCat };
}

export async function deleteCmsMediaById(id) {
  assertPersistenceAvailable();
  if (!isMongoConfigured()) {
    const removed = sqlite.deleteMediaAssetByIdSqlite(id);
    if (removed) {
      sqlite.logActivity({
        action: "delete",
        entityType: "media",
        entityId: id,
        summary: `Deleted media asset ${removed.original_name}`,
      });
      safeRevalidate();
    }
    return Boolean(removed);
  }
  await connectMongo();
  const asset = await MediaAsset.findById(id);
  if (!asset) return false;
  await deleteManagedAsset(asset);
  await MediaAsset.deleteOne({ _id: asset._id });
  await logMongoActivity({
    action: "delete",
    entityType: "media",
    entityId: id,
    summary: `Deleted media asset ${asset.originalName}`,
  });
  safeRevalidate();
  return true;
}

export async function deleteCmsMediaByUrl(publicUrl) {
  assertPersistenceAvailable();
  if (!publicUrl) return;
  if (!isMongoConfigured()) {
    sqlite.removeMediaRecordAndFile(publicUrl);
    return;
  }
  await connectMongo();
  const asset = await MediaAsset.findOne({ publicUrl });
  if (asset) {
    await deleteManagedAsset(asset);
    await MediaAsset.deleteOne({ _id: asset._id });
  }
}

// --- Projects CRUD ---
export async function upsertCmsProject(input) {
  assertPersistenceAvailable();
  if (!isMongoConfigured()) {
    const project = sqlite.upsertProject(input);
    sqlite.logActivity({
      action: input.id ? "update" : "create",
      entityType: "project",
      entityId: project.id,
      summary: `${input.id ? "Updated" : "Added"} project "${project.title}"`,
    });
    safeRevalidate();
    return project;
  }

  await seedMongoIfEmpty();
  let doc = input.id ? await Project.findById(input.id).catch(() => null) : null;
  if (doc && input.image && doc.thumbnailUrl && doc.thumbnailUrl !== input.image) {
    await deleteCmsMediaByUrl(doc.thumbnailUrl);
  }

  if (!doc) {
    const maxDoc = await Project.findOne().sort({ displayOrder: -1 }).lean();
    const nextOrder = (maxDoc?.displayOrder || 0) + 1;
    doc = await Project.create({
      indexLabel: input.index || String(nextOrder).padStart(3, "0"),
      title: String(input.title || "Untitled Project").trim(),
      subtitle: String(input.subtitle || "").trim(),
      category: String(input.category || "Engineering").trim(),
      year: String(input.year || "2026").trim(),
      description: String(input.description || "").trim(),
      longDescription: String(input.longDescription || input.description || "").trim(),
      thumbnailUrl: String(input.image || "/images/projects/neural-vision.jpg").trim(),
      thumbnailPublicId: input.thumbnailPublicId || "",
      gallery: Array.isArray(input.gallery) ? input.gallery : [],
      techStack: Array.isArray(input.techStack) ? input.techStack : [],
      githubUrl: String(input.githubUrl || "").trim(),
      liveUrl: String(input.liveUrl || "").trim(),
      highlights: Array.isArray(input.highlights) ? input.highlights : [],
      scale: Number(input.scale ?? 1),
      featured: Boolean(input.featured),
      isPublished: input.isPublished !== false,
      displayOrder: nextOrder,
    });
    await logMongoActivity({
      action: "create",
      entityType: "project",
      entityId: String(doc._id),
      summary: `Created project "${doc.title}"`,
    });
  } else {
    doc.title = String(input.title ?? doc.title).trim();
    doc.subtitle = String(input.subtitle ?? doc.subtitle).trim();
    doc.category = String(input.category ?? doc.category).trim();
    doc.year = String(input.year ?? doc.year).trim();
    doc.description = String(input.description ?? doc.description).trim();
    doc.longDescription = String(
      input.longDescription ?? doc.longDescription ?? doc.description
    ).trim();
    if (input.image !== undefined) doc.thumbnailUrl = String(input.image).trim();
    if (input.thumbnailPublicId !== undefined)
      doc.thumbnailPublicId = input.thumbnailPublicId;
    if (Array.isArray(input.gallery)) doc.gallery = input.gallery;
    if (Array.isArray(input.techStack)) doc.techStack = input.techStack;
    if (input.githubUrl !== undefined) doc.githubUrl = String(input.githubUrl).trim();
    if (input.liveUrl !== undefined) doc.liveUrl = String(input.liveUrl).trim();
    if (Array.isArray(input.highlights)) doc.highlights = input.highlights;
    if (input.featured !== undefined) doc.featured = Boolean(input.featured);
    if (input.isPublished !== undefined) doc.isPublished = Boolean(input.isPublished);
    await doc.save();
    await logMongoActivity({
      action: "update",
      entityType: "project",
      entityId: String(doc._id),
      summary: `Updated project "${doc.title}"`,
    });
  }

  safeRevalidate();
  return mapMongoProject(doc);
}

export async function deleteCmsProject(id) {
  assertPersistenceAvailable();
  if (!isMongoConfigured()) {
    const ok = sqlite.deleteProject(id);
    if (ok) {
      sqlite.logActivity({
        action: "delete",
        entityType: "project",
        entityId: id,
        summary: `Deleted project ${id}`,
      });
      safeRevalidate();
    }
    return ok;
  }

  await connectMongo();
  const doc = await Project.findById(id).catch(() => null);
  if (!doc) return false;
  if (doc.thumbnailUrl) await deleteCmsMediaByUrl(doc.thumbnailUrl);
  for (const g of doc.gallery || []) {
    if (g.url) await deleteCmsMediaByUrl(g.url);
  }
  await Project.deleteOne({ _id: doc._id });
  await logMongoActivity({
    action: "delete",
    entityType: "project",
    entityId: id,
    summary: `Deleted project "${doc.title}"`,
  });
  safeRevalidate();
  return true;
}

export async function reorderCmsProjects(orderedIds) {
  assertPersistenceAvailable();
  if (!isMongoConfigured()) {
    sqlite.reorderProjects(orderedIds);
    safeRevalidate();
    return;
  }
  await connectMongo();
  await Promise.all(
    orderedIds.map((id, idx) =>
      Project.updateOne(
        { _id: id },
        {
          $set: {
            displayOrder: idx + 1,
            indexLabel: String(idx + 1).padStart(3, "0"),
          },
        }
      )
    )
  );
  safeRevalidate();
}

// --- Skills CRUD ---
export async function upsertCmsSkill(input) {
  assertPersistenceAvailable();
  if (!isMongoConfigured()) {
    const skill = sqlite.upsertSkill(input);
    sqlite.logActivity({
      action: input.id ? "update" : "create",
      entityType: "skill",
      entityId: skill.id,
      summary: `${input.id ? "Updated" : "Added"} skill "${skill.name}"`,
    });
    safeRevalidate();
    return skill;
  }

  await seedMongoIfEmpty();
  let doc = input.id ? await Skill.findById(input.id).catch(() => null) : null;
  if (doc && input.logoUrl !== undefined && doc.logoUrl && doc.logoUrl !== input.logoUrl) {
    await deleteCmsMediaByUrl(doc.logoUrl);
  }

  const iconKey = String(input.iconKey ?? doc?.iconKey ?? "").trim();
  const brandColor = String(
    input.brandColor || SKILL_BRAND_COLORS[iconKey] || doc?.brandColor || "#F5F3EF"
  ).trim();

  if (!doc) {
    const maxDoc = await Skill.findOne().sort({ displayOrder: -1 }).lean();
    const nextOrder = (maxDoc?.displayOrder || 0) + 1;
    doc = await Skill.create({
      categoryId: String(input.categoryId || "tools").trim(),
      categoryName: String(input.categoryName || "Tools and Technologies").trim(),
      categoryDescription: String(input.categoryDescription || "").trim(),
      name: String(input.name || "Untitled Skill").trim(),
      iconKey,
      logoUrl: String(input.logoUrl || "").trim(),
      cloudinaryPublicId: input.cloudinaryPublicId || "",
      brandColor,
      focus: String(input.focus || "").trim(),
      isPublished: input.isPublished !== false,
      displayOrder: nextOrder,
    });
    await logMongoActivity({
      action: "create",
      entityType: "skill",
      entityId: String(doc._id),
      summary: `Created skill "${doc.name}"`,
    });
  } else {
    doc.categoryId = String(input.categoryId ?? doc.categoryId).trim();
    doc.categoryName = String(input.categoryName ?? doc.categoryName).trim();
    doc.name = String(input.name ?? doc.name).trim();
    doc.iconKey = iconKey;
    if (input.logoUrl !== undefined) doc.logoUrl = String(input.logoUrl).trim();
    doc.brandColor = brandColor;
    doc.focus = String(input.focus ?? doc.focus ?? "").trim();
    if (input.isPublished !== undefined) doc.isPublished = Boolean(input.isPublished);
    await doc.save();
    await logMongoActivity({
      action: "update",
      entityType: "skill",
      entityId: String(doc._id),
      summary: `Updated skill "${doc.name}"`,
    });
  }

  safeRevalidate();
  return mapMongoSkill(doc);
}

export async function deleteCmsSkill(id) {
  assertPersistenceAvailable();
  if (!isMongoConfigured()) {
    const ok = sqlite.deleteSkill(id);
    if (ok) {
      sqlite.logActivity({
        action: "delete",
        entityType: "skill",
        entityId: id,
        summary: `Deleted skill ${id}`,
      });
      safeRevalidate();
    }
    return ok;
  }

  await connectMongo();
  const doc = await Skill.findById(id).catch(() => null);
  if (!doc) return false;
  if (doc.logoUrl) await deleteCmsMediaByUrl(doc.logoUrl);
  await Skill.deleteOne({ _id: doc._id });
  await logMongoActivity({
    action: "delete",
    entityType: "skill",
    entityId: id,
    summary: `Deleted skill "${doc.name}"`,
  });
  safeRevalidate();
  return true;
}

export async function reorderCmsSkills(orderedIds) {
  assertPersistenceAvailable();
  if (!isMongoConfigured()) {
    sqlite.reorderSkills(orderedIds);
    safeRevalidate();
    return;
  }
  await connectMongo();
  await Promise.all(
    orderedIds.map((id, idx) =>
      Skill.updateOne({ _id: id }, { $set: { displayOrder: idx + 1 } })
    )
  );
  safeRevalidate();
}

// --- Achievements CRUD ---
export async function upsertCmsAchievement(input) {
  assertPersistenceAvailable();
  if (!isMongoConfigured()) {
    const item = sqlite.upsertAchievement(input);
    sqlite.logActivity({
      action: input.id ? "update" : "create",
      entityType: "achievement",
      entityId: item.id,
      summary: `${input.id ? "Updated" : "Added"} achievement "${item.title}"`,
    });
    safeRevalidate();
    return item;
  }

  await seedMongoIfEmpty();
  let doc = input.id ? await Achievement.findById(input.id).catch(() => null) : null;
  if (
    doc &&
    input.certificateUrl !== undefined &&
    doc.certificateUrl &&
    doc.certificateUrl !== input.certificateUrl
  ) {
    await deleteCmsMediaByUrl(doc.certificateUrl);
  }

  if (!doc) {
    const maxDoc = await Achievement.findOne().sort({ displayOrder: -1 }).lean();
    const nextOrder = (maxDoc?.displayOrder || 0) + 1;
    doc = await Achievement.create({
      title: String(input.title || "Untitled Achievement").trim(),
      description: String(input.description || "").trim(),
      organization: String(input.organization || "").trim(),
      issueDate: String(input.issueDate || "").trim(),
      category: String(input.category || "Certificate").trim(),
      certificateUrl: String(input.certificateUrl || "").trim(),
      certificatePublicId: input.certificatePublicId || "",
      certificateType: String(input.certificateType || "").trim(),
      certificateName: String(input.certificateName || "").trim(),
      credentialUrl: String(input.credentialUrl || "").trim(),
      isPublished: input.isPublished !== false,
      displayOrder: nextOrder,
    });
    await logMongoActivity({
      action: "create",
      entityType: "achievement",
      entityId: String(doc._id),
      summary: `Created achievement "${doc.title}"`,
    });
  } else {
    doc.title = String(input.title ?? doc.title).trim();
    doc.description = String(input.description ?? doc.description ?? "").trim();
    doc.organization = String(input.organization ?? doc.organization ?? "").trim();
    doc.issueDate = String(input.issueDate ?? doc.issueDate ?? "").trim();
    doc.category = String(input.category ?? doc.category ?? "Certificate").trim();
    if (input.certificateUrl !== undefined)
      doc.certificateUrl = String(input.certificateUrl).trim();
    if (input.certificateType !== undefined)
      doc.certificateType = String(input.certificateType).trim();
    if (input.certificateName !== undefined)
      doc.certificateName = String(input.certificateName).trim();
    if (input.credentialUrl !== undefined)
      doc.credentialUrl = String(input.credentialUrl).trim();
    if (input.isPublished !== undefined) doc.isPublished = Boolean(input.isPublished);
    await doc.save();
    await logMongoActivity({
      action: "update",
      entityType: "achievement",
      entityId: String(doc._id),
      summary: `Updated achievement "${doc.title}"`,
    });
  }

  safeRevalidate();
  return mapMongoAchievement(doc);
}

export async function deleteCmsAchievement(id) {
  assertPersistenceAvailable();
  if (!isMongoConfigured()) {
    const ok = sqlite.deleteAchievement(id);
    if (ok) {
      sqlite.logActivity({
        action: "delete",
        entityType: "achievement",
        entityId: id,
        summary: `Deleted achievement ${id}`,
      });
      safeRevalidate();
    }
    return ok;
  }

  await connectMongo();
  const doc = await Achievement.findById(id).catch(() => null);
  if (!doc) return false;
  if (doc.certificateUrl) await deleteCmsMediaByUrl(doc.certificateUrl);
  await Achievement.deleteOne({ _id: doc._id });
  await logMongoActivity({
    action: "delete",
    entityType: "achievement",
    entityId: id,
    summary: `Deleted achievement "${doc.title}"`,
  });
  safeRevalidate();
  return true;
}

export async function reorderCmsAchievements(orderedIds) {
  assertPersistenceAvailable();
  if (!isMongoConfigured()) {
    sqlite.reorderAchievements(orderedIds);
    safeRevalidate();
    return;
  }
  await connectMongo();
  await Promise.all(
    orderedIds.map((id, idx) =>
      Achievement.updateOne({ _id: id }, { $set: { displayOrder: idx + 1 } })
    )
  );
  safeRevalidate();
}

// --- Contact Messages ---
export async function saveCmsContactMessage(msg) {
  assertPersistenceAvailable();
  if (!isMongoConfigured()) {
    return sqlite.saveContactMessage(msg);
  }
  await connectMongo();
  const doc = await ContactMessage.create({
    name: msg.name,
    email: msg.email,
    subject: msg.subject,
    message: msg.message,
    deliveredVia: msg.deliveredVia || "inbox",
    isRead: false,
  });
  return {
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    subject: doc.subject,
    message: doc.message,
    deliveredVia: doc.deliveredVia,
    isRead: doc.isRead,
    createdAt: doc.createdAt.toISOString(),
  };
}

export async function getCmsContactMessages() {
  assertPersistenceAvailable();
  if (!isMongoConfigured()) {
    return sqlite.getContactMessages();
  }
  await connectMongo();
  const docs = await ContactMessage.find().sort({ createdAt: -1 }).lean();
  return docs.map((m) => ({
    id: String(m._id),
    name: m.name,
    email: m.email,
    subject: m.subject,
    message: m.message,
    deliveredVia: m.deliveredVia || "inbox",
    isRead: Boolean(m.isRead),
    createdAt: m.createdAt ? new Date(m.createdAt).toISOString() : "",
  }));
}

export async function markCmsContactMessageRead(id) {
  assertPersistenceAvailable();
  if (!isMongoConfigured()) {
    sqlite.markContactMessageRead(id);
    return;
  }
  await connectMongo();
  await ContactMessage.updateOne({ _id: id }, { $set: { isRead: true } });
}

export async function deleteCmsContactMessage(id) {
  assertPersistenceAvailable();
  if (!isMongoConfigured()) {
    sqlite.deleteContactMessage(id);
    return;
  }
  await connectMongo();
  await ContactMessage.deleteOne({ _id: id });
}

export async function getCmsSetting(key) {
  if (!isMongoConfigured()) {
    return sqlite.getSetting(key);
  }
  await seedMongoIfEmpty();
  if (key === "contact") {
    const doc = await WebsiteSettings.findOne({ singletonKey: "default" }).lean();
    return doc?.contact || null;
  }
  if (key === "personal") {
    return Homepage.findOne({ singletonKey: "default" }).lean();
  }
  return null;
}
