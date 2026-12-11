"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Award,
  Eye,
  EyeOff,
  FileText,
  Pencil,
  Plus,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { SkillLogo } from "@/components/BrandIcon";
import { ProjectModal } from "@/components/ProjectModal";

const INPUT_CLASS =
  "w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F11]/80 border border-[#F5F3EF]/16 text-sm text-[#F5F3EF] placeholder:text-[#999999]/50 focus:outline-none focus:border-[#D6A45C]";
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

function swapItems(list, index, dir) {
  const target = index + dir;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}

const SKILL_CATEGORIES = [
  { id: "languages", name: "Programming Languages" },
  { id: "frontend", name: "Frontend Development" },
  { id: "backend", name: "Backend Development" },
  { id: "databases", name: "Databases" },
  { id: "ml", name: "Machine Learning" },
  { id: "tools", name: "Tools and Technologies" },
];

const ICON_PRESETS = [
  { key: "", label: "Custom Uploaded Logo / Default" },
  { key: "siC", label: "C" },
  { key: "siCplusplus", label: "C++" },
  { key: "siPython", label: "Python (Blue & Yellow)" },
  { key: "siJavascript", label: "JavaScript (Yellow)" },
  { key: "siReact", label: "React (Cyan)" },
  { key: "siNextdotjs", label: "Next.js" },
  { key: "siTailwindcss", label: "Tailwind CSS" },
  { key: "siThreedotjs", label: "Three.js" },
  { key: "siFramer", label: "Framer Motion" },
  { key: "siNodedotjs", label: "Node.js" },
  { key: "siExpress", label: "Express" },
  { key: "siMongodb", label: "MongoDB" },
  { key: "siMysql", label: "MySQL" },
  { key: "siPostgresql", label: "PostgreSQL" },
  { key: "siTensorflow", label: "TensorFlow" },
  { key: "siScikitlearn", label: "Scikit-learn" },
  { key: "siOpencv", label: "OpenCV (RGB)" },
  { key: "siGit", label: "Git" },
  { key: "siGithub", label: "GitHub" },
  { key: "siDocker", label: "Docker" },
  { key: "siLinux", label: "Linux" },
  { key: "siVercel", label: "Vercel" },
];

export function ProjectsPanel({ data, onRefresh, notify }) {
  const [projects, setProjects] = useState(data.projects || []);
  const [editing, setEditing] = useState(null);
  const [previewProject, setPreviewProject] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setImageFile(null);
    setImagePreview("");
    setEditing({
      title: "",
      subtitle: "",
      category: "Full-Stack",
      year: String(new Date().getFullYear()),
      description: "",
      longDescription: "",
      image: "/images/projects/neural-vision.jpg",
      gallery: [],
      techStackText: "Next.js, React, Tailwind CSS",
      highlightsText: "",
      githubUrl: "",
      liveUrl: "",
      featured: false,
      isPublished: true,
    });
  };

  const openEdit = (p) => {
    setImageFile(null);
    setImagePreview("");
    setEditing({
      ...p,
      gallery: p.gallery || [],
      featured: Boolean(p.featured),
      isPublished: p.isPublished !== false,
      techStackText: (p.techStack || []).join(", "),
      highlightsText: (p.highlights || []).join("\n"),
    });
  };

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !editing) return;
    setUploadingGallery(true);
    try {
      const nextGallery = [...(editing.gallery || [])];
      for (const f of files) {
        const up = await uploadMedia(f, "projects");
        nextGallery.push({
          url: up.publicUrl,
          publicId: up.cloudinaryPublicId || "",
          caption: f.name,
        });
      }
      setEditing({ ...editing, gallery: nextGallery });
      notify("success", `Uploaded ${files.length} gallery image(s).`);
    } catch (err) {
      notify("error", err.message || "Gallery upload failed.");
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing?.title?.trim()) {
      notify("error", "Project title is required.");
      return;
    }
    setSaving(true);
    try {
      let imageUrl = editing.image;
      if (imageFile) {
        const uploaded = await uploadMedia(imageFile, "projects");
        imageUrl = uploaded.publicUrl;
      }

      const payload = {
        ...editing,
        image: imageUrl,
        techStack: editing.techStackText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        highlights: editing.highlightsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const method = editing.id ? "PUT" : "POST";
      const res = await fetch("/api/admin/projects", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const out = await res.json();
      if (!res.ok || !out.ok) throw new Error(out.error || "Save failed.");

      const fresh = await onRefresh();
      setProjects(fresh.projects || []);
      setEditing(null);
      setImageFile(null);
      if (imagePreview) URL.revokeObjectURL(imagePreview);
      setImagePreview("");
      notify("success", "Project saved.");
    } catch (err) {
      notify("error", err.message || "Unable to save project.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/admin/projects?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete project.");
      const fresh = await onRefresh();
      setProjects(fresh.projects || []);
      notify("success", "Project deleted.");
    } catch (err) {
      notify("error", err.message);
    }
  };

  const handleMove = async (idx, dir) => {
    const next = swapItems(projects, idx, dir);
    if (next === projects) return;
    setProjects(next);
    await fetch("/api/admin/projects", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: next.map((p) => p.id) }),
    });
    const fresh = await onRefresh();
    setProjects(fresh.projects || []);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#F5F3EF]">Projects</h2>
          <p className="text-xs text-[#999999]">
            Add, reorder, edit, or delete projects showcased in the 3D Project Universe.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#D6A45C] text-[#080909] hover:bg-[#E2B26B] transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Project</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="p-6 rounded-2xl glass-panel-strong space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#F5F3EF]">
              {editing.id ? `Edit: ${editing.title}` : "New Project"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="p-1.5 rounded-full bg-[#202020] text-[#999999] hover:text-[#F5F3EF]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLASS}>Title</label>
              <input
                type="text"
                required
                className={INPUT_CLASS}
                value={editing.title || ""}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Subtitle</label>
              <input
                type="text"
                className={INPUT_CLASS}
                value={editing.subtitle || ""}
                onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Category</label>
              <input
                type="text"
                className={INPUT_CLASS}
                value={editing.category || ""}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Year</label>
              <input
                type="text"
                className={INPUT_CLASS}
                value={editing.year || ""}
                onChange={(e) => setEditing({ ...editing, year: e.target.value })}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>GitHub URL</label>
              <input
                type="url"
                className={INPUT_CLASS}
                value={editing.githubUrl || ""}
                onChange={(e) => setEditing({ ...editing, githubUrl: e.target.value })}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Live Demo URL</label>
              <input
                type="url"
                className={INPUT_CLASS}
                value={editing.liveUrl || ""}
                onChange={(e) => setEditing({ ...editing, liveUrl: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className={LABEL_CLASS}>Tech Stack (comma separated)</label>
            <input
              type="text"
              className={INPUT_CLASS}
              value={editing.techStackText || ""}
              onChange={(e) => setEditing({ ...editing, techStackText: e.target.value })}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Credential Verification URL (optional)</label>
            <input
              type="url"
              placeholder="https://coursera.org/verify/..."
              className={INPUT_CLASS}
              value={editing.credentialUrl || ""}
              onChange={(e) =>
                setEditing({ ...editing, credentialUrl: e.target.value })
              }
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[#F5F3EF] cursor-pointer">
            <input
              type="checkbox"
              checked={editing.isPublished !== false}
              onChange={(e) =>
                setEditing({ ...editing, isPublished: e.target.checked })
              }
              className="accent-[#D6A45C]"
            />
            <span>Published (visible on public site)</span>
          </label>

          <div>
            <label className={LABEL_CLASS}>Short Description</label>
            <textarea
              rows={2}
              className={INPUT_CLASS}
              value={editing.description || ""}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Detailed Architecture Summary</label>
            <textarea
              rows={3}
              className={INPUT_CLASS}
              value={editing.longDescription || ""}
              onChange={(e) => setEditing({ ...editing, longDescription: e.target.value })}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Highlights (one per line)</label>
            <textarea
              rows={3}
              className={INPUT_CLASS}
              value={editing.highlightsText || ""}
              onChange={(e) => setEditing({ ...editing, highlightsText: e.target.value })}
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-[#F5F3EF] cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isPublished !== false}
                onChange={(e) =>
                  setEditing({ ...editing, isPublished: e.target.checked })
                }
                className="accent-[#D6A45C]"
              />
              <span>Published (visible on public site)</span>
            </label>

            <label className="inline-flex items-center gap-2 text-xs text-[#F5F3EF] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.featured)}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                className="accent-[#D6A45C]"
              />
              <span>Featured Project</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            {(imagePreview || editing.image) && (
              <img
                src={imagePreview || editing.image}
                alt="Cover preview"
                className="w-36 h-20 object-cover rounded-xl border border-[#F5F3EF]/20"
              />
            )}
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel text-xs text-[#F5F3EF] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Replace Thumbnail</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  if (imagePreview) URL.revokeObjectURL(imagePreview);
                  setImageFile(f);
                  setImagePreview(URL.createObjectURL(f));
                }}
                className="hidden"
              />
            </label>
          </div>

          {/* Additional Project Gallery Images */}
          <div className="space-y-3 pt-2 border-t border-[#F5F3EF]/12">
            <div className="flex items-center justify-between gap-3">
              <label className={LABEL_CLASS}>Additional Project Images</label>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-panel text-xs text-[#F5F3EF] cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#D6A45C]" />
                <span>{uploadingGallery ? "Uploading..." : "Add Gallery Images"}</span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleGalleryUpload}
                  disabled={uploadingGallery}
                  className="hidden"
                />
              </label>
            </div>
            {(editing.gallery || []).length > 0 && (
              <div className="flex flex-wrap gap-3">
                {editing.gallery.map((g, gi) => (
                  <div key={gi} className="relative w-24 h-16 rounded-xl overflow-hidden border border-[#F5F3EF]/15">
                    <img src={g.url} alt="Gallery" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          gallery: editing.gallery.filter((_, i) => i !== gi),
                        })
                      }
                      aria-label="Remove gallery image"
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#080909]/85 text-[#F5F3EF] flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold bg-[#D6A45C] text-[#080909] hover:bg-[#E2B26B] transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving..." : "Save Project"}</span>
          </button>
        </form>
      )}

      <div className="space-y-3">
        {projects.map((p, idx) => (
          <div
            key={p.id}
            className="p-4 rounded-2xl glass-panel flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4 min-w-0">
              <img
                src={p.image}
                alt={p.title}
                className="w-20 h-12 rounded-xl object-cover border border-[#F5F3EF]/15 shrink-0"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-code text-xs text-[#D6A45C]">{p.index}</span>
                  <h4 className="text-sm font-semibold text-[#F5F3EF] truncate">{p.title}</h4>
                  {p.featured && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D6A45C]/15 border border-[#D6A45C]/40 text-[10px] text-[#D6A45C]">
                      <Star className="w-2.5 h-2.5" />
                      <span>Featured</span>
                    </span>
                  )}
                  {p.isPublished === false && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#202020] border border-[#F5F3EF]/15 text-[10px] text-[#999999]">
                      <EyeOff className="w-2.5 h-2.5" />
                      <span>Draft</span>
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#999999] truncate">
                  {p.category} • {(p.techStack || []).join(", ")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setPreviewProject(p)}
                className="p-2 rounded-lg bg-[#202020] text-[#D6A45C] hover:bg-[#2a2a2d]"
                aria-label="Preview project"
                title="Preview Project"
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleMove(idx, -1)}
                disabled={idx === 0}
                className="p-2 rounded-lg bg-[#202020] text-[#999999] hover:text-[#F5F3EF] disabled:opacity-30"
                aria-label="Move up"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleMove(idx, 1)}
                disabled={idx === projects.length - 1}
                className="p-2 rounded-lg bg-[#202020] text-[#999999] hover:text-[#F5F3EF] disabled:opacity-30"
                aria-label="Move down"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => openEdit(p)}
                className="p-2 rounded-lg bg-[#202020] text-[#F5F3EF] hover:bg-[#2a2a2d]"
                aria-label="Edit project"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(p.id)}
                className="p-2 rounded-lg bg-[#202020] text-[#999999] hover:text-red-400"
                aria-label="Delete project"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ProjectModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />
    </div>
  );
}

export function SkillsPanel({ data, onRefresh, notify }) {
  const [skills, setSkills] = useState(data.skills || []);
  const [editing, setEditing] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setLogoFile(null);
    setLogoPreview("");
    setEditing({
      name: "",
      categoryId: "languages",
      categoryName: "Programming Languages",
      iconKey: "siPython",
      logoUrl: "",
      brandColor: "",
      focus: "",
      isPublished: true,
    });
  };

  const openEdit = (sk) => {
    setLogoFile(null);
    setLogoPreview("");
    setEditing({ ...sk });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing?.name?.trim()) {
      notify("error", "Skill name is required.");
      return;
    }
    setSaving(true);
    try {
      let logoUrl = editing.logoUrl || "";
      if (logoFile) {
        const uploaded = await uploadMedia(logoFile, "skills");
        logoUrl = uploaded.publicUrl;
      }

      const catObj = SKILL_CATEGORIES.find((c) => c.id === editing.categoryId);
      const payload = {
        ...editing,
        categoryName: catObj ? catObj.name : editing.categoryName,
        logoUrl,
      };

      const method = editing.id ? "PUT" : "POST";
      const res = await fetch("/api/admin/skills", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const out = await res.json();
      if (!res.ok || !out.ok) throw new Error(out.error || "Save failed.");

      const fresh = await onRefresh();
      setSkills(fresh.skills || []);
      setEditing(null);
      setLogoFile(null);
      if (logoPreview) URL.revokeObjectURL(logoPreview);
      setLogoPreview("");
      notify("success", "Skill saved with original brand logo.");
    } catch (err) {
      notify("error", err.message || "Unable to save skill.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/admin/skills?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete skill.");
      const fresh = await onRefresh();
      setSkills(fresh.skills || []);
      notify("success", "Skill deleted.");
    } catch (err) {
      notify("error", err.message);
    }
  };

  const handleMove = async (idx, dir) => {
    const next = swapItems(skills, idx, dir);
    if (next === skills) return;
    setSkills(next);
    await fetch("/api/admin/skills", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: next.map((s) => s.id) }),
    });
    const fresh = await onRefresh();
    setSkills(fresh.skills || []);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#F5F3EF]">
            Skills & Brand Logos
          </h2>
          <p className="text-xs text-[#999999]">
            Logos retain their authentic original brand colors on the public site.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#D6A45C] text-[#080909] hover:bg-[#E2B26B] transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Skill</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="p-6 rounded-2xl glass-panel-strong space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#F5F3EF]">
              {editing.id ? `Edit: ${editing.name}` : "Add Skill"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="p-1.5 rounded-full bg-[#202020] text-[#999999]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLASS}>Skill Name</label>
              <input
                type="text"
                required
                className={INPUT_CLASS}
                value={editing.name || ""}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
            </div>

            <div>
              <label className={LABEL_CLASS}>Category</label>
              <select
                className={INPUT_CLASS}
                value={editing.categoryId || "tools"}
                onChange={(e) => {
                  const cat = SKILL_CATEGORIES.find((c) => c.id === e.target.value);
                  setEditing({
                    ...editing,
                    categoryId: e.target.value,
                    categoryName: cat ? cat.name : editing.categoryName,
                  });
                }}
              >
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={LABEL_CLASS}>Built-in Brand Logo</label>
              <select
                className={INPUT_CLASS}
                value={editing.iconKey || ""}
                onChange={(e) =>
                  setEditing({ ...editing, iconKey: e.target.value, brandColor: "" })
                }
              >
                {ICON_PRESETS.map((p) => (
                  <option key={p.key || "none"} value={p.key}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={LABEL_CLASS}>Focus Tag (optional)</label>
              <input
                type="text"
                placeholder="e.g. Deep Learning, Component UI"
                className={INPUT_CLASS}
                value={editing.focus || ""}
                onChange={(e) => setEditing({ ...editing, focus: e.target.value })}
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[#F5F3EF] cursor-pointer">
            <input
              type="checkbox"
              checked={editing.isPublished !== false}
              onChange={(e) =>
                setEditing({ ...editing, isPublished: e.target.checked })
              }
              className="accent-[#D6A45C]"
            />
            <span>Published (visible on public site)</span>
          </label>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-[#18181B] border border-white/15">
              <SkillLogo
                name={editing.name || "Skill"}
                iconKey={editing.iconKey}
                logoUrl={logoPreview || editing.logoUrl}
                brandColor={editing.brandColor}
                className="w-6 h-6"
              />
            </div>

            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel text-xs text-[#F5F3EF] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Custom Logo (PNG/SVG/WebP)</span>
              <input
                type="file"
                accept="image/png,image/svg+xml,image/webp,image/jpeg"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  if (logoPreview) URL.revokeObjectURL(logoPreview);
                  setLogoFile(f);
                  setLogoPreview(URL.createObjectURL(f));
                }}
                className="hidden"
              />
            </label>

            {(logoPreview || editing.logoUrl) && (
              <button
                type="button"
                onClick={() => {
                  setLogoFile(null);
                  if (logoPreview) URL.revokeObjectURL(logoPreview);
                  setLogoPreview("");
                  setEditing({ ...editing, logoUrl: "" });
                }}
                className="text-xs text-[#999999] hover:text-[#F5F3EF]"
              >
                Clear custom logo
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold bg-[#D6A45C] text-[#080909] hover:bg-[#E2B26B] transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving..." : "Save Skill"}</span>
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {skills.map((sk, idx) => (
          <div
            key={sk.id}
            className="p-3.5 rounded-2xl glass-panel flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#18181B] border border-white/10 flex items-center justify-center shrink-0">
                <SkillLogo
                  name={sk.name}
                  iconKey={sk.iconKey}
                  logoUrl={sk.logoUrl}
                  brandColor={sk.brandColor}
                  className="w-5 h-5"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-[#F5F3EF] truncate">{sk.name}</p>
                  {sk.isPublished === false && (
                    <span className="px-2 py-0.5 rounded-full bg-[#202020] text-[10px] text-[#999999]">
                      Draft
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#999999] truncate">{sk.categoryName}</p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => handleMove(idx, -1)}
                disabled={idx === 0}
                className="p-1.5 rounded-lg bg-[#202020] text-[#999999] disabled:opacity-30"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleMove(idx, 1)}
                disabled={idx === skills.length - 1}
                className="p-1.5 rounded-lg bg-[#202020] text-[#999999] disabled:opacity-30"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => openEdit(sk)}
                className="p-1.5 rounded-lg bg-[#202020] text-[#F5F3EF]"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(sk.id)}
                className="p-1.5 rounded-lg bg-[#202020] text-[#999999] hover:text-red-400"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AchievementsPanel({ data, onRefresh, notify }) {
  const [achievements, setAchievements] = useState(data.achievements || []);
  const [editing, setEditing] = useState(null);
  const [certFile, setCertFile] = useState(null);
  const [certPreview, setCertPreview] = useState("");
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setCertFile(null);
    setCertPreview("");
    setEditing({
      title: "",
      description: "",
      organization: "",
      issueDate: "",
      category: "Certificate",
      certificateUrl: "",
      certificateType: "",
      certificateName: "",
      credentialUrl: "",
      isPublished: true,
    });
  };

  const openEdit = (a) => {
    setCertFile(null);
    setCertPreview("");
    setEditing({ ...a });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing?.title?.trim()) {
      notify("error", "Achievement title is required.");
      return;
    }
    setSaving(true);
    try {
      let certificateUrl = editing.certificateUrl || "";
      let certificateType = editing.certificateType || "";
      let certificateName = editing.certificateName || "";

      if (certFile) {
        const uploaded = await uploadMedia(certFile, "certificates");
        certificateUrl = uploaded.publicUrl;
        certificateType = uploaded.mimeType;
        certificateName = uploaded.originalName;
      }

      const payload = {
        ...editing,
        certificateUrl,
        certificateType,
        certificateName,
      };

      const method = editing.id ? "PUT" : "POST";
      const res = await fetch("/api/admin/achievements", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const out = await res.json();
      if (!res.ok || !out.ok) throw new Error(out.error || "Save failed.");

      const fresh = await onRefresh();
      setAchievements(fresh.achievements || []);
      setEditing(null);
      setCertFile(null);
      if (certPreview) URL.revokeObjectURL(certPreview);
      setCertPreview("");
      notify("success", "Achievement & certificate saved.");
    } catch (err) {
      notify("error", err.message || "Unable to save achievement.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/admin/achievements?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete achievement.");
      const fresh = await onRefresh();
      setAchievements(fresh.achievements || []);
      notify("success", "Achievement deleted.");
    } catch (err) {
      notify("error", err.message);
    }
  };

  const handleMove = async (idx, dir) => {
    const next = swapItems(achievements, idx, dir);
    if (next === achievements) return;
    setAchievements(next);
    await fetch("/api/admin/achievements", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: next.map((a) => a.id) }),
    });
    const fresh = await onRefresh();
    setAchievements(fresh.achievements || []);
  };

  const activePreviewUrl = certPreview || editing?.certificateUrl;
  const activeIsPdf =
    certFile?.type === "application/pdf" ||
    editing?.certificateType === "application/pdf" ||
    String(activePreviewUrl || "").toLowerCase().endsWith(".pdf");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#F5F3EF]">
            Achievements & Certificates
          </h2>
          <p className="text-xs text-[#999999]">
            Upload certificate images or PDFs for internships, courses, and competitions.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#D6A45C] text-[#080909] hover:bg-[#E2B26B] transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Achievement</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="p-6 rounded-2xl glass-panel-strong space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#F5F3EF]">
              {editing.id ? `Edit: ${editing.title}` : "New Achievement"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="p-1.5 rounded-full bg-[#202020] text-[#999999]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLASS}>Achievement Title</label>
              <input
                type="text"
                required
                className={INPUT_CLASS}
                value={editing.title || ""}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Issuing Organization</label>
              <input
                type="text"
                className={INPUT_CLASS}
                value={editing.organization || ""}
                onChange={(e) => setEditing({ ...editing, organization: e.target.value })}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Issue Date</label>
              <input
                type="text"
                placeholder="e.g. March 2026"
                className={INPUT_CLASS}
                value={editing.issueDate || ""}
                onChange={(e) => setEditing({ ...editing, issueDate: e.target.value })}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Category</label>
              <select
                className={INPUT_CLASS}
                value={editing.category || "Certificate"}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              >
                <option value="Internship">Internship</option>
                <option value="Competition">Competition</option>
                <option value="Course">Course</option>
                <option value="Hackathon">Hackathon</option>
                <option value="Certificate">Certificate</option>
                <option value="Achievement">Achievement</option>
              </select>
            </div>
          </div>

          <div>
            <label className={LABEL_CLASS}>Credential Verification URL (optional)</label>
            <input
              type="url"
              placeholder="https://coursera.org/verify/..."
              className={INPUT_CLASS}
              value={editing.credentialUrl || ""}
              onChange={(e) =>
                setEditing({ ...editing, credentialUrl: e.target.value })
              }
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[#F5F3EF] cursor-pointer">
            <input
              type="checkbox"
              checked={editing.isPublished !== false}
              onChange={(e) =>
                setEditing({ ...editing, isPublished: e.target.checked })
              }
              className="accent-[#D6A45C]"
            />
            <span>Published (visible on public site)</span>
          </label>

          <div>
            <label className={LABEL_CLASS}>Short Description</label>
            <textarea
              rows={3}
              className={INPUT_CLASS}
              value={editing.description || ""}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            />
          </div>

          <div className="space-y-3 pt-2">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel text-xs text-[#F5F3EF] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Certificate (Image or PDF)</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf,.pdf"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  if (certPreview) URL.revokeObjectURL(certPreview);
                  setCertFile(f);
                  setCertPreview(URL.createObjectURL(f));
                }}
                className="hidden"
              />
            </label>

            {activePreviewUrl && (
              <div className="p-3 rounded-2xl bg-[#080909]/70 border border-[#F5F3EF]/15">
                {activeIsPdf ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-[#F5F3EF]">
                      <FileText className="w-4 h-4" />
                      <span>{certFile?.name || editing.certificateName || "PDF Certificate"}</span>
                    </div>
                    <iframe
                      src={activePreviewUrl}
                      title="Certificate PDF preview"
                      className="w-full h-56 rounded-xl bg-white"
                    />
                  </div>
                ) : (
                  <img
                    src={activePreviewUrl}
                    alt="Certificate preview"
                    className="max-h-56 rounded-xl object-contain"
                  />
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold bg-[#D6A45C] text-[#080909] hover:bg-[#E2B26B] transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving..." : "Save Achievement"}</span>
          </button>
        </form>
      )}

      <div className="space-y-3">
        {achievements.map((a, idx) => (
          <div
            key={a.id}
            className="p-4 rounded-2xl glass-panel flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-14 h-12 rounded-xl bg-[#18181B] border border-[#F5F3EF]/15 flex items-center justify-center overflow-hidden shrink-0">
                {a.certificateUrl ? (
                  a.certificateType === "application/pdf" ||
                  a.certificateUrl.toLowerCase().endsWith(".pdf") ? (
                    <FileText className="w-5 h-5 text-[#D6A45C]" />
                  ) : (
                    <img
                      src={a.certificateUrl}
                      alt={a.title}
                      className="w-full h-full object-cover"
                    />
                  )
                ) : (
                  <Award className="w-5 h-5 text-[#D6A45C]" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-semibold text-[#F5F3EF] truncate">{a.title}</h4>
                  {a.isPublished === false && (
                    <span className="px-2 py-0.5 rounded-full bg-[#202020] text-[10px] text-[#999999]">
                      Draft
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#999999] truncate">
                  {a.organization || "—"} {a.issueDate ? `• ${a.issueDate}` : ""}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleMove(idx, -1)}
                disabled={idx === 0}
                className="p-2 rounded-lg bg-[#202020] text-[#999999] disabled:opacity-30"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleMove(idx, 1)}
                disabled={idx === achievements.length - 1}
                className="p-2 rounded-lg bg-[#202020] text-[#999999] disabled:opacity-30"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => openEdit(a)}
                className="p-2 rounded-lg bg-[#202020] text-[#F5F3EF]"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(a.id)}
                className="p-2 rounded-lg bg-[#202020] text-[#999999] hover:text-red-400"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
