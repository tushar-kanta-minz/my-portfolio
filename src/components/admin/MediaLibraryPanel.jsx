"use client";

import { useState } from "react";
import { Check, Monitor, Smartphone, Trash2, Upload } from "lucide-react";

const CATEGORIES = [
  { id: "backgrounds", label: "Homepage Background" },
  { id: "portraits", label: "Profile Portrait" },
  { id: "about", label: "About Section Images" },
  { id: "projects", label: "Project Images" },
  { id: "other", label: "Other Website Images" },
];

async function uploadMedia(file, category) {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("category", category);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const data = await res.json();
  if (!res.ok || !data.ok) throw new Error(data.error || "Upload failed.");
  return data.file;
}

export function MediaLibraryPanel({ data, onSaveSetting, onRefresh, notify }) {
  const [selectedCat, setSelectedCat] = useState("backgrounds");
  const [backdrop, setBackdrop] = useState(
    data.heroBackdrop || { enabled: true, image: "", alt: "Hero background", dimOpacity: 0.44 }
  );
  const [previewMode, setPreviewMode] = useState("desktop");
  const [uploading, setUploading] = useState(false);

  const assets = (data.mediaAssets || []).filter((a) =>
    selectedCat === "all" ? true : a.category === selectedCat
  );

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadMedia(file, selectedCat);
      if (selectedCat === "backgrounds") {
        const next = { ...backdrop, enabled: true, image: uploaded.publicUrl };
        await onSaveSetting("heroBackdrop", next);
        setBackdrop(next);
      } else if (selectedCat === "portraits") {
        await onSaveSetting("personal", {
          ...data.personal,
          profileImage: uploaded.publicUrl,
        });
      } else if (selectedCat === "about") {
        await onSaveSetting("about", {
          ...data.about,
          image: uploaded.publicUrl,
        });
      }
      await onRefresh();
      notify("success", `Uploaded ${uploaded.originalName} to ${selectedCat}.`);
    } catch (err) {
      notify("error", err.message || "Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  const handleSetActive = async (asset) => {
    try {
      const res = await fetch("/api/admin/media", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: asset.id, category: asset.category }),
      });
      const out = await res.json();
      if (!res.ok || !out.ok) throw new Error(out.error || "Activation failed.");
      if (asset.category === "backgrounds") {
        setBackdrop({ ...backdrop, enabled: true, image: asset.publicUrl });
      }
      await onRefresh();
      notify("success", `Activated ${asset.originalName} on public portfolio.`);
    } catch (err) {
      notify("error", err.message || "Failed to activate image.");
    }
  };

  const handleDelete = async (asset) => {
    try {
      const res = await fetch(`/api/admin/media?id=${encodeURIComponent(asset.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete image.");
      await onRefresh();
      notify("success", `Deleted ${asset.originalName}.`);
    } catch (err) {
      notify("error", err.message);
    }
  };

  const handleBackdropSave = async () => {
    try {
      await onSaveSetting("heroBackdrop", backdrop);
      await onRefresh();
      notify("success", "Background display settings updated.");
    } catch (err) {
      notify("error", err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Category Selector & Upload */}
      <div className="p-6 rounded-2xl glass-panel space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#F5F3EF]">
              Background, Portrait & Image Library
            </h2>
            <p className="text-xs text-[#999999]">
              Upload, preview, delete, and activate images across Desktop and Mobile viewports.
            </p>
          </div>

          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#D6A45C] text-[#080909] hover:bg-[#E2B26B] cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? "Uploading..." : "Upload Image"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCat(c.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                selectedCat === c.id
                  ? "bg-[#D6A45C] text-[#080909]"
                  : "bg-[#202020] text-[#999999] hover:text-[#F5F3EF]"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Desktop & Mobile Backdrop Preview */}
      {selectedCat === "backgrounds" && (
        <div className="p-6 rounded-2xl glass-panel space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-[#F5F3EF]">
              Active Background Preview & Controls
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewMode("desktop")}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs ${
                  previewMode === "desktop"
                    ? "bg-[#D6A45C] text-[#080909]"
                    : "bg-[#202020] text-[#999999]"
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode("mobile")}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs ${
                  previewMode === "mobile"
                    ? "bg-[#D6A45C] text-[#080909]"
                    : "bg-[#202020] text-[#999999]"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile</span>
              </button>
            </div>
          </div>

          <div
            className={`mx-auto relative rounded-2xl overflow-hidden bg-[#080909] border border-[#F5F3EF]/18 flex items-center justify-center transition-all ${
              previewMode === "mobile" ? "w-56 aspect-[9/16]" : "w-full aspect-[16/7]"
            }`}
          >
            {backdrop.image ? (
              <>
                <img
                  src={backdrop.image}
                  alt="Active hero backdrop"
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundColor: `rgba(8, 9, 9, ${backdrop.dimOpacity ?? 0.44})`,
                  }}
                />
              </>
            ) : (
              <p className="text-xs text-[#999999] p-4 text-center">No active background</p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex items-center gap-2 text-xs text-[#F5F3EF]">
              <input
                type="checkbox"
                checked={Boolean(backdrop.enabled)}
                onChange={(e) => setBackdrop({ ...backdrop, enabled: e.target.checked })}
                className="accent-[#D6A45C]"
              />
              <span>Show Hero Background</span>
            </label>

            <div className="flex items-center gap-3 flex-1 max-w-xs">
              <span className="text-xs text-[#999999] shrink-0">
                Dim: {Number(backdrop.dimOpacity ?? 0.44).toFixed(2)}
              </span>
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

            <button
              type="button"
              onClick={handleBackdropSave}
              className="px-4 py-2 rounded-full text-xs font-semibold bg-[#D6A45C] text-[#080909] hover:bg-[#E2B26B]"
            >
              Save Display Options
            </button>
          </div>
        </div>
      )}

      {/* Asset Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {assets.length === 0 ? (
          <div className="sm:col-span-2 lg:col-span-3 p-8 rounded-2xl glass-panel text-center text-xs text-[#999999]">
            No uploaded images in `{selectedCat}` yet. Upload an image above to add one.
          </div>
        ) : (
          assets.map((asset) => {
            const canActivate =
              asset.category === "backgrounds" ||
              asset.category === "portraits" ||
              asset.category === "about";
            const isCurrentlyUsed =
              asset.isActive ||
              asset.publicUrl === backdrop.image ||
              asset.publicUrl === data.personal?.profileImage ||
              asset.publicUrl === data.about?.image;

            return (
              <div
                key={asset.id}
                className="rounded-2xl glass-panel overflow-hidden flex flex-col justify-between"
              >
                <div className="relative h-36 bg-[#080909]">
                  <img
                    src={asset.publicUrl}
                    alt={asset.originalName}
                    className="w-full h-full object-cover"
                  />
                  {isCurrentlyUsed && (
                    <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#D6A45C] text-[#080909] text-[10px] font-semibold">
                      <Check className="w-3 h-3" />
                      <span>Active</span>
                    </span>
                  )}
                </div>

                <div className="p-3.5 space-y-2.5">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#F5F3EF] truncate">
                      {asset.originalName}
                    </p>
                    <p className="text-[10px] text-[#999999]">
                      {Math.round((asset.sizeBytes || 0) / 1024)} KB • {asset.storageProvider}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    {canActivate ? (
                      <button
                        type="button"
                        onClick={() => handleSetActive(asset)}
                        className="px-3 py-1 rounded-full bg-[#202020] border border-[#F5F3EF]/15 text-[11px] text-[#F5F3EF] hover:border-[#D6A45C]"
                      >
                        Set Active
                      </button>
                    ) : (
                      <span className="text-[10px] font-mono-code text-[#999999]">
                        {asset.category}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDelete(asset)}
                      aria-label="Delete asset"
                      className="p-1.5 rounded-lg bg-[#202020] text-[#999999] hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
