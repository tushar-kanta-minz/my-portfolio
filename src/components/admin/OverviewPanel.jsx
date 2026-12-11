"use client";

import { useState } from "react";
import {
  Activity,
  Award,
  CheckCircle2,
  Code2,
  Database,
  FileText,
  FolderKanban,
  Globe,
  HardDrive,
  Inbox,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";

const INPUT_CLASS =
  "w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F11]/85 border border-[#F5F3EF]/16 text-sm text-[#F5F3EF] placeholder:text-[#999999]/50 focus:outline-none focus:border-[#D6A45C]";
const LABEL_CLASS = "block text-xs uppercase tracking-[0.14em] text-[#999999] mb-1.5";

async function uploadMedia(file, category) {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("category", category);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const data = await res.json();
  if (!res.ok || !data.ok) throw new Error(data.error || "Upload failed.");
  return data.file;
}

export function OverviewPanel({ data, onNavigate }) {
  const stats = data.overviewStats || {
    totalProjects: (data.projects || []).length,
    publishedProjects: (data.projects || []).filter((p) => p.isPublished !== false).length,
    draftProjects: (data.projects || []).filter((p) => p.isPublished === false).length,
    totalSkills: (data.skills || []).length,
    publishedSkills: (data.skills || []).filter((s) => s.isPublished !== false).length,
    draftSkills: (data.skills || []).filter((s) => s.isPublished === false).length,
    totalAchievements: (data.achievements || []).length,
    publishedAchievements: (data.achievements || []).filter((a) => a.isPublished !== false).length,
    draftAchievements: (data.achievements || []).filter((a) => a.isPublished === false).length,
    resumeStatus: data.resume?.fileUrl ? "Active" : "Missing",
    resumeFileName: data.resume?.fileName || "",
    totalMessages: 0,
    unreadMessages: 0,
    mediaCount: (data.mediaAssets || []).length,
    databaseMode: "sqlite-local",
    storageMode: "local-disk",
  };
  const activities = data.activityLogs || [];

  const cards = [
    {
      label: "Projects",
      value: stats.totalProjects,
      sub: `${stats.publishedProjects} published • ${stats.draftProjects} draft`,
      icon: FolderKanban,
      tab: "projects",
    },
    {
      label: "Skills",
      value: stats.totalSkills,
      sub: `${stats.publishedSkills} published • ${stats.draftSkills} draft`,
      icon: Code2,
      tab: "skills",
    },
    {
      label: "Achievements",
      value: stats.totalAchievements,
      sub: `${stats.publishedAchievements} published • ${stats.draftAchievements} draft`,
      icon: Award,
      tab: "achievements",
    },
    {
      label: "Resume PDF",
      value: stats.resumeStatus,
      sub: stats.resumeFileName || "Upload a resume PDF",
      icon: FileText,
      tab: "resume",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#F5F3EF]">CMS Overview</h2>
          <p className="text-xs text-[#999999]">
            Monitor published content, drafts, active resume, storage health, and recent changes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#202020] border border-[#F5F3EF]/12 text-[#E8C99A]">
            <Database className="w-3 h-3 text-[#D6A45C]" />
            <span>
              {stats.databaseMode === "mongodb-atlas" ? "MongoDB Atlas" : "Local SQLite"}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#202020] border border-[#F5F3EF]/12 text-[#E8C99A]">
            <HardDrive className="w-3 h-3 text-[#D6A45C]" />
            <span>
              {stats.storageMode === "cloudinary" ? "Cloudinary CDN" : "Local Storage"}
            </span>
          </span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.label}
              type="button"
              onClick={() => onNavigate?.(c.tab)}
              className="text-left p-5 rounded-2xl glass-panel hover:border-[#D6A45C]/60 transition-all space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.14em] text-[#999999]">
                  {c.label}
                </span>
                <span className="w-8 h-8 rounded-lg bg-[#D6A45C]/15 border border-[#D6A45C]/30 flex items-center justify-center text-[#D6A45C]">
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <p className="text-2xl font-bold text-[#F5F3EF]">{c.value}</p>
              <p className="text-[11px] text-[#999999] truncate">{c.sub}</p>
            </button>
          );
        })}
      </div>

      {/* Quick Status Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl glass-panel space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#F5F3EF]">Publication Snapshot</h3>
            <CheckCircle2 className="w-4 h-4 text-[#D6A45C]" />
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#080909]/65 border border-[#F5F3EF]/10">
              <span className="text-[#999999] block">Total Media Assets</span>
              <span className="text-base font-semibold text-[#F5F3EF]">
                {stats.mediaCount}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#080909]/65 border border-[#F5F3EF]/10">
              <span className="text-[#999999] block">Inbox Messages</span>
              <span className="text-base font-semibold text-[#F5F3EF]">
                {stats.totalMessages}
                {stats.unreadMessages > 0 ? ` (${stats.unreadMessages} new)` : ""}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => onNavigate?.("media")}
              className="px-3.5 py-1.5 rounded-full bg-[#202020] border border-[#F5F3EF]/15 text-xs text-[#F5F3EF] hover:border-[#D6A45C]"
            >
              Manage Images
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.("contact")}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#202020] border border-[#F5F3EF]/15 text-xs text-[#F5F3EF] hover:border-[#D6A45C]"
            >
              <Inbox className="w-3 h-3 text-[#D6A45C]" />
              <span>Open Inbox</span>
            </button>
          </div>
        </div>

        <div className="p-5 rounded-2xl glass-panel space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#F5F3EF]">
              Recent Management Activity
            </h3>
            <Activity className="w-4 h-4 text-[#D6A45C]" />
          </div>
          {activities.length === 0 ? (
            <p className="text-xs text-[#999999] py-4">
              Recent updates made in the dashboard will appear here automatically.
            </p>
          ) : (
            <ul className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {activities.slice(0, 8).map((act) => (
                <li
                  key={act.id}
                  className="flex items-center justify-between gap-2 text-xs p-2.5 rounded-xl bg-[#080909]/60 border border-[#F5F3EF]/8"
                >
                  <span className="text-[#F5F3EF]/90 truncate">{act.summary}</span>
                  <span className="text-[10px] font-mono-code text-[#999999] shrink-0">
                    {act.entityType}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export function SocialLinksPanel({ data, onSaveSetting, notify }) {
  const [socials, setSocials] = useState(
    (data.socials || []).map((s, idx) => ({
      ...s,
      enabled: s.enabled !== false,
      displayOrder: s.displayOrder ?? idx + 1,
    }))
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSetting("socials", socials);
      notify("success", "Social links updated across the portfolio.");
    } catch (err) {
      notify("error", err.message || "Failed to save social links.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="p-6 rounded-2xl glass-panel space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#F5F3EF]">Social Links</h2>
            <p className="text-xs text-[#999999]">
              Manage GitHub, LinkedIn, Instagram, Email, or custom links and toggle public visibility.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setSocials([
                ...socials,
                {
                  id: "instagram",
                  platform: "instagram",
                  label: "Instagram",
                  handle: "",
                  url: "",
                  enabled: true,
                },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#D6A45C] text-[#080909] text-xs font-semibold hover:bg-[#E2B26B]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Social Profile</span>
          </button>
        </div>

        <div className="space-y-3">
          {socials.map((soc, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-xl bg-[#080909]/65 border border-[#F5F3EF]/12 items-center"
            >
              <select
                value={soc.platform || soc.id || "website"}
                onChange={(e) => {
                  const next = [...socials];
                  next[idx] = { ...soc, id: e.target.value, platform: e.target.value };
                  setSocials(next);
                }}
                className={`${INPUT_CLASS} md:col-span-2`}
              >
                <option value="github">GitHub</option>
                <option value="linkedin">LinkedIn</option>
                <option value="instagram">Instagram</option>
                <option value="email">Email</option>
                <option value="x">X / Twitter</option>
                <option value="website">Website</option>
              </select>

              <input
                type="text"
                placeholder="Label"
                value={soc.label || ""}
                onChange={(e) => {
                  const next = [...socials];
                  next[idx] = { ...soc, label: e.target.value };
                  setSocials(next);
                }}
                className={`${INPUT_CLASS} md:col-span-2`}
              />

              <input
                type="text"
                placeholder="Handle (optional)"
                value={soc.handle || ""}
                onChange={(e) => {
                  const next = [...socials];
                  next[idx] = { ...soc, handle: e.target.value };
                  setSocials(next);
                }}
                className={`${INPUT_CLASS} md:col-span-2`}
              />

              <input
                type="text"
                placeholder="https://... or mailto:..."
                value={soc.url || ""}
                onChange={(e) => {
                  const next = [...socials];
                  next[idx] = { ...soc, url: e.target.value };
                  setSocials(next);
                }}
                className={`${INPUT_CLASS} md:col-span-4`}
              />

              <label className="md:col-span-1 inline-flex items-center gap-1.5 text-xs text-[#F5F3EF] cursor-pointer">
                <input
                  type="checkbox"
                  checked={soc.enabled !== false}
                  onChange={(e) => {
                    const next = [...socials];
                    next[idx] = { ...soc, enabled: e.target.checked };
                    setSocials(next);
                  }}
                  className="accent-[#D6A45C]"
                />
                <span>Active</span>
              </label>

              <button
                type="button"
                onClick={() => setSocials(socials.filter((_, i) => i !== idx))}
                className="md:col-span-1 p-2 rounded-lg text-[#999999] hover:text-red-400 justify-self-end"
                aria-label="Remove social link"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold bg-[#D6A45C] text-[#080909] hover:bg-[#E2B26B] disabled:opacity-60 transition-colors"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? "Saving..." : "Save Social Links"}</span>
      </button>
    </form>
  );
}

export function WebsiteSettingsPanel({ data, onSaveSetting, notify }) {
  const initialWs = data.websiteSettings || {};
  const [ws, setWs] = useState({
    siteTitle: initialWs.siteTitle || "",
    siteDescription: initialWs.siteDescription || "",
    keywordsText: (initialWs.keywords || []).join(", "),
    faviconUrl: initialWs.faviconUrl || "",
    ogImageUrl: initialWs.ogImageUrl || "",
    footerTagline: initialWs.footerTagline || data.footer?.tagline || "",
    copyrightText: initialWs.copyrightText || "",
    themeAccentColor: initialWs.themeAccentColor || "#D6A45C",
    showParticleOverlay: initialWs.showParticleOverlay !== false,
  });
  const [faviconFile, setFaviconFile] = useState(null);
  const [ogFile, setOgFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let faviconUrl = ws.faviconUrl;
      let ogImageUrl = ws.ogImageUrl;

      if (faviconFile) {
        const up = await uploadMedia(faviconFile, "settings");
        faviconUrl = up.publicUrl;
        setFaviconFile(null);
      }
      if (ogFile) {
        const up = await uploadMedia(ogFile, "settings");
        ogImageUrl = up.publicUrl;
        setOgFile(null);
      }

      const payload = {
        siteTitle: ws.siteTitle,
        siteDescription: ws.siteDescription,
        keywords: ws.keywordsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        faviconUrl,
        ogImageUrl,
        footerTagline: ws.footerTagline,
        copyrightText: ws.copyrightText,
        themeAccentColor: ws.themeAccentColor,
        showParticleOverlay: ws.showParticleOverlay,
      };

      await onSaveSetting("websiteSettings", payload);
      setWs({ ...ws, faviconUrl, ogImageUrl });
      notify("success", "Website SEO, metadata, and footer settings saved.");
    } catch (err) {
      notify("error", err.message || "Failed to save website settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="p-6 rounded-2xl glass-panel space-y-4">
        <div className="flex items-center gap-2.5">
          <Globe className="w-5 h-5 text-[#D6A45C]" />
          <h2 className="text-lg font-semibold text-[#F5F3EF]">
            Website Settings & SEO Metadata
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={LABEL_CLASS}>Website Title</label>
            <input
              type="text"
              className={INPUT_CLASS}
              value={ws.siteTitle}
              onChange={(e) => setWs({ ...ws, siteTitle: e.target.value })}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Theme Accent Hex</label>
            <input
              type="text"
              className={INPUT_CLASS}
              value={ws.themeAccentColor}
              onChange={(e) => setWs({ ...ws, themeAccentColor: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>Website Description (Meta & OG)</label>
          <textarea
            rows={2}
            className={INPUT_CLASS}
            value={ws.siteDescription}
            onChange={(e) => setWs({ ...ws, siteDescription: e.target.value })}
          />
        </div>

        <div>
          <label className={LABEL_CLASS}>SEO Keywords (comma separated)</label>
          <input
            type="text"
            className={INPUT_CLASS}
            value={ws.keywordsText}
            onChange={(e) => setWs({ ...ws, keywordsText: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div>
            <label className={LABEL_CLASS}>Footer Tagline</label>
            <input
              type="text"
              className={INPUT_CLASS}
              value={ws.footerTagline}
              onChange={(e) => setWs({ ...ws, footerTagline: e.target.value })}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Custom Copyright Text (optional)</label>
            <input
              type="text"
              placeholder="Defaults to © Year Name. Footer tagline."
              className={INPUT_CLASS}
              value={ws.copyrightText}
              onChange={(e) => setWs({ ...ws, copyrightText: e.target.value })}
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[#F5F3EF] cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={ws.showParticleOverlay}
            onChange={(e) => setWs({ ...ws, showParticleOverlay: e.target.checked })}
            className="accent-[#D6A45C]"
          />
          <span>Enable Interactive Particle Overlay over Hero Backdrop</span>
        </label>

        {/* Favicon & Open Graph Image */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#F5F3EF]/12">
          <div className="p-4 rounded-xl bg-[#080909]/60 border border-[#F5F3EF]/10 space-y-3">
            <label className={LABEL_CLASS}>Favicon</label>
            {ws.faviconUrl && (
              <img
                src={ws.faviconUrl}
                alt="Favicon"
                className="w-10 h-10 rounded-lg object-contain bg-[#141414] p-1 border border-[#F5F3EF]/15"
              />
            )}
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full glass-panel text-xs text-[#F5F3EF] cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#D6A45C]" />
              <span>{faviconFile ? faviconFile.name : "Upload Favicon"}</span>
              <input
                type="file"
                accept="image/png,image/x-icon,image/svg+xml,image/webp"
                onChange={(e) => setFaviconFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>

          <div className="p-4 rounded-xl bg-[#080909]/60 border border-[#F5F3EF]/10 space-y-3">
            <label className={LABEL_CLASS}>Open Graph Social Share Image</label>
            {ws.ogImageUrl && (
              <img
                src={ws.ogImageUrl}
                alt="Open Graph preview"
                className="w-full h-24 rounded-lg object-cover border border-[#F5F3EF]/15"
              />
            )}
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full glass-panel text-xs text-[#F5F3EF] cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#D6A45C]" />
              <span>{ogFile ? ogFile.name : "Upload OG Image (1200x630)"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setOgFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold bg-[#D6A45C] text-[#080909] hover:bg-[#E2B26B] disabled:opacity-60 transition-colors"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? "Saving..." : "Save Website Settings"}</span>
      </button>
    </form>
  );
}
