"use client";

import { useState } from "react";
import { Download, Eye, Save, Trash2, Upload } from "lucide-react";

const INPUT_CLASS =
  "w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F11]/80 border border-[#F5F3EF]/16 text-sm text-[#F5F3EF] placeholder:text-[#999999]/50 focus:outline-none focus:border-[#D6A45C]";
const LABEL_CLASS = "block text-xs uppercase tracking-[0.14em] text-[#999999] mb-1.5";

async function uploadMedia(file, category) {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("category", category);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error || "Upload failed.");
  }
  return data.file;
}

export function HeroSettingsPanel({ data, onSaveSetting, notify }) {
  const [personal, setPersonal] = useState(data.personal || {});
  const [visibility, setVisibility] = useState(
    data.sectionVisibility || {
      hero: true,
      about: true,
      projects: true,
      skills: true,
      achievements: true,
      contact: true,
    }
  );
  const [projectsSection, setProjectsSection] = useState(data.projectsSection || {});
  const [skillsSection, setSkillsSection] = useState(data.skillsSection || {});
  const [achievementsSection, setAchievementsSection] = useState(
    data.achievementsSection || {}
  );
  const [portraitFile, setPortraitFile] = useState(null);
  const [portraitPreview, setPortraitPreview] = useState("");
  const [saving, setSaving] = useState(false);

  const handlePortraitSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (portraitPreview) URL.revokeObjectURL(portraitPreview);
    setPortraitFile(file);
    setPortraitPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updatedPersonal = { ...personal };
      if (portraitFile) {
        const uploaded = await uploadMedia(portraitFile, "portraits");
        updatedPersonal.profileImage = uploaded.publicUrl;
        setPersonal(updatedPersonal);
        setPortraitFile(null);
        if (portraitPreview) URL.revokeObjectURL(portraitPreview);
        setPortraitPreview("");
      }
      await onSaveSetting("personal", updatedPersonal);
      await onSaveSetting("sectionVisibility", visibility);
      await onSaveSetting("projectsSection", projectsSection);
      await onSaveSetting("skillsSection", skillsSection);
      await onSaveSetting("achievementsSection", achievementsSection);
      notify("success", "Homepage copy, visibility, and section headers saved.");
    } catch (err) {
      notify("error", err.message || "Failed to save homepage settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="p-6 rounded-2xl glass-panel space-y-5">
        <h2 className="text-lg font-semibold text-[#F5F3EF]">
          Homepage Introduction & Hero Content
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={LABEL_CLASS}>Full Name</label>
            <input
              type="text"
              className={INPUT_CLASS}
              value={personal.name || ""}
              onChange={(e) => setPersonal({ ...personal, name: e.target.value })}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Designation</label>
            <input
              type="text"
              className={INPUT_CLASS}
              value={personal.designation || ""}
              onChange={(e) => setPersonal({ ...personal, designation: e.target.value })}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Headline</label>
            <input
              type="text"
              className={INPUT_CLASS}
              value={personal.headline || ""}
              onChange={(e) => setPersonal({ ...personal, headline: e.target.value })}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Headline Script Accent Phrase</label>
            <input
              type="text"
              className={INPUT_CLASS}
              value={personal.headlineAccent || ""}
              onChange={(e) => setPersonal({ ...personal, headlineAccent: e.target.value })}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Primary Button Label</label>
            <input
              type="text"
              className={INPUT_CLASS}
              value={personal.ctaPrimaryLabel || "View Projects"}
              onChange={(e) =>
                setPersonal({ ...personal, ctaPrimaryLabel: e.target.value })
              }
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Secondary Button Label</label>
            <input
              type="text"
              className={INPUT_CLASS}
              value={personal.ctaSecondaryLabel || "Download Resume"}
              onChange={(e) =>
                setPersonal({ ...personal, ctaSecondaryLabel: e.target.value })
              }
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Editorial Note</label>
            <input
              type="text"
              className={INPUT_CLASS}
              value={personal.editorialNote || ""}
              onChange={(e) => setPersonal({ ...personal, editorialNote: e.target.value })}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Availability Banner</label>
            <input
              type="text"
              className={INPUT_CLASS}
              value={personal.availability || ""}
              onChange={(e) => setPersonal({ ...personal, availability: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>Introduction Description</label>
          <textarea
            rows={3}
            className={INPUT_CLASS}
            value={personal.description || ""}
            onChange={(e) => setPersonal({ ...personal, description: e.target.value })}
          />
        </div>

        {/* 3D Particle Portrait Source Photo */}
        <div className="pt-4 border-t border-[#F5F3EF]/12 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
          <div className="sm:col-span-4">
            <div className="relative aspect-[4/4.4] rounded-2xl overflow-hidden bg-[#080909] border border-[#F5F3EF]/20">
              <img
                src={portraitPreview || personal.profileImage || "/images/portrait.jpg"}
                alt="Portrait preview"
                className="w-full h-full object-cover object-top"
              />
              {portraitPreview && (
                <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-[#D6A45C] text-[#080909] text-[10px] font-semibold">
                  Pending Save
                </span>
              )}
            </div>
          </div>

          <div className="sm:col-span-8 space-y-3">
            <p className="text-sm font-medium text-[#F5F3EF]">
              3D Particle Portrait Source Photo
            </p>
            <p className="text-xs text-[#999999]">
              Upload a portrait photo (JPG, PNG, or WebP) used as the source for particle sampling.
            </p>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel text-xs font-medium text-[#F5F3EF] hover:border-[#D6A45C] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Choose New Portrait</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePortraitSelect}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Section Visibility Toggles */}
      <div className="p-6 rounded-2xl glass-panel space-y-4">
        <h3 className="text-base font-semibold text-[#F5F3EF]">
          Public Section Visibility
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { key: "about", label: "About Section" },
            { key: "projects", label: "Projects Section" },
            { key: "skills", label: "Skills Section" },
            { key: "achievements", label: "Achievements Section" },
            { key: "contact", label: "Contact Section" },
          ].map((sec) => (
            <label
              key={sec.key}
              className="flex items-center gap-2.5 p-3 rounded-xl bg-[#080909]/60 border border-[#F5F3EF]/10 text-xs text-[#F5F3EF] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={visibility[sec.key] !== false}
                onChange={(e) =>
                  setVisibility({ ...visibility, [sec.key]: e.target.checked })
                }
                className="accent-[#D6A45C]"
              />
              <span>{sec.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Section Headings */}
      <div className="p-6 rounded-2xl glass-panel space-y-4">
        <h3 className="text-base font-semibold text-[#F5F3EF]">
          Section Headings
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={LABEL_CLASS}>Projects Heading</label>
            <input
              type="text"
              className={INPUT_CLASS}
              value={projectsSection.heading || ""}
              onChange={(e) =>
                setProjectsSection({ ...projectsSection, heading: e.target.value })
              }
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Skills Heading</label>
            <input
              type="text"
              className={INPUT_CLASS}
              value={skillsSection.heading || ""}
              onChange={(e) =>
                setSkillsSection({ ...skillsSection, heading: e.target.value })
              }
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Achievements Heading</label>
            <input
              type="text"
              className={INPUT_CLASS}
              value={achievementsSection.heading || ""}
              onChange={(e) =>
                setAchievementsSection({
                  ...achievementsSection,
                  heading: e.target.value,
                })
              }
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold bg-[#D6A45C] text-[#080909] hover:bg-[#E2B26B] disabled:opacity-60 transition-colors"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? "Saving..." : "Save Homepage Settings"}</span>
      </button>
    </form>
  );
}

export function BackdropPanel({ data, onSaveSetting, notify }) {
  const [backdrop, setBackdrop] = useState(
    data.heroBackdrop || { enabled: false, image: "", alt: "Hero background", dimOpacity: 0.44 }
  );
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSelect = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (preview) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let next = { ...backdrop };
      if (file) {
        const uploaded = await uploadMedia(file, "backgrounds");
        next.image = uploaded.publicUrl;
        next.enabled = true;
        setFile(null);
        if (preview) URL.revokeObjectURL(preview);
        setPreview("");
      }
      await onSaveSetting("heroBackdrop", next);
      setBackdrop(next);
      notify("success", "Homepage background settings updated.");
    } catch (err) {
      notify("error", err.message || "Failed to update background.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteImage = async () => {
    setSaving(true);
    try {
      const next = { ...backdrop, image: "", enabled: false };
      await onSaveSetting("heroBackdrop", next);
      setBackdrop(next);
      setFile(null);
      if (preview) URL.revokeObjectURL(preview);
      setPreview("");
      notify("success", "Background image removed.");
    } catch (err) {
      notify("error", err.message || "Failed to delete background.");
    } finally {
      setSaving(false);
    }
  };

  const activeImg = preview || backdrop.image;

  return (
    <form onSubmit={handleSave} className="p-6 rounded-2xl glass-panel space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#F5F3EF]">
            Homepage Background Image
          </h2>
          <p className="text-xs text-[#999999]">
            Upload, preview, replace, or remove the background image rendered behind the Hero section.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[#F5F3EF] cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(backdrop.enabled)}
            onChange={(e) => setBackdrop({ ...backdrop, enabled: e.target.checked })}
            className="accent-[#D6A45C]"
          />
          <span>Display Background Image</span>
        </label>
      </div>

      <div className="relative aspect-[16/7] w-full rounded-2xl overflow-hidden bg-[#080909] border border-[#F5F3EF]/18 flex items-center justify-center">
        {activeImg ? (
          <>
            <img
              src={activeImg}
              alt="Background preview"
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{ backgroundColor: `rgba(8, 9, 9, ${backdrop.dimOpacity ?? 0.44})` }}
            />
            {preview && (
              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#D6A45C] text-[#080909] text-xs font-semibold">
                Preview (Not Saved Yet)
              </span>
            )}
          </>
        ) : (
          <p className="text-sm text-[#999999]">No background image active (plain dark canvas).</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        <div>
          <label className={LABEL_CLASS}>
            Overlay Dim Opacity ({Number(backdrop.dimOpacity ?? 0.44).toFixed(2)})
          </label>
          <input
            type="range"
            min="0.1"
            max="0.9"
            step="0.02"
            value={backdrop.dimOpacity ?? 0.44}
            onChange={(e) =>
              setBackdrop({ ...backdrop, dimOpacity: parseFloat(e.target.value) })
            }
            className="w-full accent-[#D6A45C]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:justify-end">
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel text-xs font-medium text-[#F5F3EF] hover:border-[#D6A45C] cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{activeImg ? "Replace Image" : "Upload Image"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleSelect}
              className="hidden"
            />
          </label>

          {backdrop.image && (
            <button
              type="button"
              onClick={handleDeleteImage}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#202020] border border-[#F5F3EF]/20 text-xs text-[#F5F3EF] hover:border-[#D6A45C]"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold bg-[#D6A45C] text-[#080909] hover:bg-[#E2B26B] disabled:opacity-60 transition-colors"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? "Saving..." : "Save Background"}</span>
      </button>
    </form>
  );
}

export function ResumePanel({ data, onSaveSetting, notify }) {
  const [resume, setResume] = useState(data.resume || { fileUrl: "", fileName: "" });
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSelect = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setSaving(true);
    try {
      const uploaded = await uploadMedia(file, "resumes");
      const next = {
        fileUrl: uploaded.publicUrl,
        fileName: uploaded.originalName || "Resume.pdf",
        uploadedAt: new Date().toISOString(),
        fileSize: uploaded.sizeBytes,
      };
      await onSaveSetting("resume", next);
      setResume(next);
      setFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl("");
      notify("success", "Resume PDF uploaded and updated across the portfolio.");
    } catch (err) {
      notify("error", err.message || "Failed to upload resume.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      const next = { fileUrl: "", fileName: "", uploadedAt: "", fileSize: 0 };
      await onSaveSetting("resume", next);
      setResume(next);
      notify("success", "Uploaded resume deleted.");
    } catch (err) {
      notify("error", err.message || "Failed to delete resume.");
    } finally {
      setSaving(false);
    }
  };

  const activeUrl = previewUrl || resume.fileUrl;

  return (
    <form onSubmit={handleUpload} className="p-6 rounded-2xl glass-panel space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[#F5F3EF]">Resume Management (PDF)</h2>
        <p className="text-xs text-[#999999]">
          Upload your latest resume PDF. Public Navbar, Hero, and About links update automatically.
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-[#080909]/70 border border-[#F5F3EF]/15 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#F5F3EF]">
            {file ? `Selected: ${file.name}` : resume.fileName || "No resume configured"}
          </p>
          <p className="text-xs text-[#999999] mt-0.5">
            {file
              ? `${Math.round(file.size / 1024)} KB — ready to upload`
              : resume.fileUrl || "Upload a PDF file below"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {resume.fileUrl && (
            <>
              <a
                href={resume.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-panel text-xs text-[#F5F3EF]"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </a>
              <a
                href={
                  resume.fileUrl.startsWith("/api/uploads/")
                    ? `${resume.fileUrl}?download=1`
                    : resume.fileUrl
                }
                download={resume.fileName || "Resume.pdf"}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-panel text-xs text-[#F5F3EF]"
              >
                <Download className="w-3.5 h-3.5 text-[#D6A45C]" />
                <span>Download</span>
              </a>
              <button
                type="button"
                onClick={handleDelete}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#202020] border border-[#F5F3EF]/20 text-xs text-[#F5F3EF]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </>
          )}
        </div>
      </div>

      {activeUrl && (
        <div className="rounded-2xl overflow-hidden border border-[#F5F3EF]/15 bg-[#111]">
          <iframe
            src={activeUrl}
            title="Resume PDF preview"
            className="w-full h-[380px] bg-white"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full glass-panel text-xs font-medium text-[#F5F3EF] hover:border-[#D6A45C] cursor-pointer">
          <Upload className="w-3.5 h-3.5" />
          <span>Select PDF File</span>
          <input
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleSelect}
            className="hidden"
          />
        </label>

        <button
          type="submit"
          disabled={!file || saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold bg-[#D6A45C] text-[#080909] hover:bg-[#E2B26B] disabled:opacity-45 transition-colors"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "Uploading..." : "Upload & Replace Resume"}</span>
        </button>
      </div>
    </form>
  );
}
