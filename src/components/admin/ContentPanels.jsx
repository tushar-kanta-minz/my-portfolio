"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Mail, Plus, Save, Trash2, Upload } from "lucide-react";

const INPUT_CLASS =
  "w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F11]/85 border border-[#F5F3EF]/16 text-sm text-[#F5F3EF] placeholder:text-[#999999]/50 focus:outline-none focus:border-[#D6A45C]";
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

function swapItems(list, idx, dir) {
  const target = idx + dir;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  [copy[idx], copy[target]] = [copy[target], copy[idx]];
  return copy.map((item, i) => ({ ...item, order: i + 1 }));
}

export function AboutPanel({ data, onSaveSetting, notify }) {
  const initialParagraphs = (data.about?.paragraphs || []).map((p, idx) =>
    typeof p === "string"
      ? { text: p, order: idx + 1, isPublished: true }
      : { text: p.text || "", order: p.order ?? idx + 1, isPublished: p.isPublished !== false }
  );
  const initialCards = (data.about?.cards || []).map((c, idx) => ({
    ...c,
    order: c.order ?? idx + 1,
    isPublished: c.isPublished !== false,
  }));

  const [about, setAbout] = useState({
    ...data.about,
    isPublished: data.about?.isPublished !== false,
    paragraphs: initialParagraphs,
    cards: initialCards,
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [saving, setSaving] = useState(false);

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleClearImage = () => {
    setImageFile(null);
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview("");
    setAbout({ ...about, image: "" });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const nextAbout = { ...about };
      if (imageFile) {
        const uploaded = await uploadMedia(imageFile, "about");
        nextAbout.image = uploaded.publicUrl;
        setImageFile(null);
        if (imagePreview) URL.revokeObjectURL(imagePreview);
        setImagePreview("");
      }
      await onSaveSetting("about", nextAbout);
      setAbout(nextAbout);
      notify("success", "About section, paragraphs, and image saved.");
    } catch (err) {
      notify("error", err.message || "Failed to save About section.");
    } finally {
      setSaving(false);
    }
  };

  const activeImage = imagePreview || about.image;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="p-6 rounded-2xl glass-panel space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[#F5F3EF]">About Management</h2>
          <label className="inline-flex items-center gap-2 text-xs text-[#F5F3EF] cursor-pointer">
            <input
              type="checkbox"
              checked={about.isPublished !== false}
              onChange={(e) => setAbout({ ...about, isPublished: e.target.checked })}
              className="accent-[#D6A45C]"
            />
            <span>Published on Public Site</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={LABEL_CLASS}>Eyebrow</label>
            <input
              type="text"
              className={INPUT_CLASS}
              value={about.eyebrow || ""}
              onChange={(e) => setAbout({ ...about, eyebrow: e.target.value })}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Annotation</label>
            <input
              type="text"
              className={INPUT_CLASS}
              value={about.annotation || ""}
              onChange={(e) => setAbout({ ...about, annotation: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>Heading (last word uses accent color)</label>
          <input
            type="text"
            className={INPUT_CLASS}
            value={about.heading || ""}
            onChange={(e) => setAbout({ ...about, heading: e.target.value })}
          />
        </div>

        {/* Uploadable About Image */}
        <div className="pt-3 border-t border-[#F5F3EF]/12 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
          <div className="sm:col-span-5">
            <div className="relative aspect-[16/11] rounded-2xl overflow-hidden bg-[#080909] border border-[#F5F3EF]/18 flex items-center justify-center">
              {activeImage ? (
                <>
                  <img
                    src={activeImage}
                    alt="About section preview"
                    className="w-full h-full object-cover"
                  />
                  {imagePreview && (
                    <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-[#D6A45C] text-[#080909] text-[10px] font-semibold">
                      Pending Save
                    </span>
                  )}
                </>
              ) : (
                <span className="text-xs text-[#999999]">No About image set</span>
              )}
            </div>
          </div>

          <div className="sm:col-span-7 space-y-3">
            <p className="text-sm font-medium text-[#F5F3EF]">About Section Photograph</p>
            <p className="text-xs text-[#999999]">
              Upload or replace the photograph featured on the right column of About Me.
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel text-xs font-medium text-[#F5F3EF] hover:border-[#D6A45C] cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#D6A45C]" />
                <span>{activeImage ? "Replace Image" : "Upload Image"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/svg+xml"
                  onChange={handleImageSelect}
                  className="hidden"
                />
              </label>

              {activeImage && (
                <button
                  type="button"
                  onClick={handleClearImage}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#202020] border border-[#F5F3EF]/18 text-xs text-[#F5F3EF] hover:border-[#D6A45C]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Paragraphs CRUD with Order & Publish */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <label className={LABEL_CLASS}>Bio Paragraphs (Reorder & Publish)</label>
            <button
              type="button"
              onClick={() =>
                setAbout({
                  ...about,
                  paragraphs: [
                    ...(about.paragraphs || []),
                    {
                      text: "",
                      order: (about.paragraphs || []).length + 1,
                      isPublished: true,
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full glass-panel text-xs text-[#F5F3EF]"
            >
              <Plus className="w-3 h-3" />
              <span>Add Paragraph</span>
            </button>
          </div>

          {(about.paragraphs || []).map((p, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl bg-[#080909]/60 border border-[#F5F3EF]/10 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <label className="inline-flex items-center gap-1.5 text-[#F5F3EF]">
                  <input
                    type="checkbox"
                    checked={p.isPublished !== false}
                    onChange={(e) => {
                      const next = [...about.paragraphs];
                      next[idx] = { ...p, isPublished: e.target.checked };
                      setAbout({ ...about, paragraphs: next });
                    }}
                    className="accent-[#D6A45C]"
                  />
                  <span>Published</span>
                </label>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() =>
                      setAbout({
                        ...about,
                        paragraphs: swapItems(about.paragraphs, idx, -1),
                      })
                    }
                    className="p-1.5 rounded-lg bg-[#202020] text-[#999999] disabled:opacity-30"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === about.paragraphs.length - 1}
                    onClick={() =>
                      setAbout({
                        ...about,
                        paragraphs: swapItems(about.paragraphs, idx, 1),
                      })
                    }
                    className="p-1.5 rounded-lg bg-[#202020] text-[#999999] disabled:opacity-30"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAbout({
                        ...about,
                        paragraphs: about.paragraphs.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1.5 rounded-lg bg-[#202020] text-[#999999] hover:text-red-400"
                    aria-label="Remove paragraph"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <textarea
                rows={3}
                className={INPUT_CLASS}
                value={p.text}
                onChange={(e) => {
                  const next = [...about.paragraphs];
                  next[idx] = { ...p, text: e.target.value };
                  setAbout({ ...about, paragraphs: next });
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Info & Education Boxes */}
      <div className="p-6 rounded-2xl glass-panel space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#F5F3EF]">
            Education & Profile Info Cards
          </h3>
          <button
            type="button"
            onClick={() =>
              setAbout({
                ...about,
                cards: [
                  ...(about.cards || []),
                  {
                    label: "Label",
                    title: "Value",
                    detail: "",
                    note: "",
                    order: (about.cards || []).length + 1,
                    isPublished: true,
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full glass-panel text-xs text-[#F5F3EF]"
          >
            <Plus className="w-3 h-3" />
            <span>Add Card</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(about.cards || []).map((card, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-[#080909]/65 border border-[#F5F3EF]/12 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <label className="inline-flex items-center gap-1.5 text-[#F5F3EF]">
                  <input
                    type="checkbox"
                    checked={card.isPublished !== false}
                    onChange={(e) => {
                      const next = [...about.cards];
                      next[idx] = { ...card, isPublished: e.target.checked };
                      setAbout({ ...about, cards: next });
                    }}
                    className="accent-[#D6A45C]"
                  />
                  <span>Published</span>
                </label>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() =>
                      setAbout({ ...about, cards: swapItems(about.cards, idx, -1) })
                    }
                    className="p-1.5 rounded-lg bg-[#202020] text-[#999999] disabled:opacity-30"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === about.cards.length - 1}
                    onClick={() =>
                      setAbout({ ...about, cards: swapItems(about.cards, idx, 1) })
                    }
                    className="p-1.5 rounded-lg bg-[#202020] text-[#999999] disabled:opacity-30"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAbout({
                        ...about,
                        cards: about.cards.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1.5 rounded-lg bg-[#202020] text-[#999999] hover:text-red-400"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <input
                type="text"
                placeholder="Label (e.g. EDUCATION)"
                value={card.label || ""}
                onChange={(e) => {
                  const next = [...about.cards];
                  next[idx] = { ...card, label: e.target.value };
                  setAbout({ ...about, cards: next });
                }}
                className={INPUT_CLASS}
              />
              <input
                type="text"
                placeholder="Primary Value"
                value={card.title || ""}
                onChange={(e) => {
                  const next = [...about.cards];
                  next[idx] = { ...card, title: e.target.value };
                  setAbout({ ...about, cards: next });
                }}
                className={INPUT_CLASS}
              />
              <textarea
                rows={2}
                placeholder="Optional subtext"
                value={card.detail || ""}
                onChange={(e) => {
                  const next = [...about.cards];
                  next[idx] = { ...card, detail: e.target.value };
                  setAbout({ ...about, cards: next });
                }}
                className={INPUT_CLASS}
              />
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
        <span>{saving ? "Saving..." : "Save About Section"}</span>
      </button>
    </form>
  );
}

export function ContactFooterPanel({ data, onSaveSetting, notify }) {
  const [contact, setContact] = useState(data.contact || {});
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSetting("contact", contact);
      notify("success", "Contact information updated.");
    } catch (err) {
      notify("error", err.message || "Failed to save Contact info.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="space-y-6">
        <div className="p-6 rounded-2xl glass-panel space-y-4">
          <h2 className="text-lg font-semibold text-[#F5F3EF]">Contact Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLASS}>Eyebrow</label>
              <input
                type="text"
                className={INPUT_CLASS}
                value={contact.eyebrow || ""}
                onChange={(e) => setContact({ ...contact, eyebrow: e.target.value })}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Annotation</label>
              <input
                type="text"
                className={INPUT_CLASS}
                value={contact.annotation || ""}
                onChange={(e) => setContact({ ...contact, annotation: e.target.value })}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Public Contact Email</label>
              <input
                type="email"
                className={INPUT_CLASS}
                value={contact.email || ""}
                onChange={(e) => setContact({ ...contact, email: e.target.value })}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Response Note</label>
              <input
                type="text"
                className={INPUT_CLASS}
                value={contact.responseNote || ""}
                onChange={(e) => setContact({ ...contact, responseNote: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>Heading</label>
            <input
              type="text"
              className={INPUT_CLASS}
              value={contact.heading || ""}
              onChange={(e) => setContact({ ...contact, heading: e.target.value })}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Subheading</label>
            <textarea
              rows={2}
              className={INPUT_CLASS}
              value={contact.subheading || ""}
              onChange={(e) => setContact({ ...contact, subheading: e.target.value })}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold bg-[#D6A45C] text-[#080909] hover:bg-[#E2B26B] disabled:opacity-60 transition-colors"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "Saving..." : "Save Contact Information"}</span>
        </button>
      </form>

      <MessagesPanel notify={notify} />
    </div>
  );
}

export function MessagesPanel({ notify }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/messages", { cache: "no-store" });
        const data = await res.json();
        if (active && res.ok) setMessages(data.messages || []);
      } catch {
        // Ignore transient load error
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async (id) => {
    const res = await fetch(`/api/admin/messages?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
      notify("success", "Message removed.");
    }
  };

  return (
    <div className="p-6 rounded-2xl glass-panel space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#F5F3EF]">Visitor Inbox</h2>
          <p className="text-xs text-[#999999]">
            Messages submitted via the Contact form (configure GMAIL_APP_PASSWORD for SMTP forwarding).
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#202020] text-xs text-[#D6A45C]">
          {messages.length} total
        </span>
      </div>

      {loading ? (
        <p className="text-xs text-[#999999]">Loading messages...</p>
      ) : messages.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[#080909]/60 border border-[#F5F3EF]/10 text-center text-sm text-[#999999]">
          No contact messages received yet.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <div
              key={m.id}
              className="p-4 rounded-2xl bg-[#080909]/65 border border-[#F5F3EF]/12 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#D6A45C]" />
                  <span className="text-sm font-semibold text-[#F5F3EF]">{m.subject}</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#202020] text-[10px] uppercase text-[#E8C99A]">
                    {m.deliveredVia}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(m.id)}
                  aria-label="Delete message"
                  className="p-1.5 rounded-lg bg-[#202020] text-[#999999] hover:text-red-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-[#E8C99A]">
                {m.name} • {m.email}
              </p>
              <p className="text-sm text-[#F5F3EF]/85 whitespace-pre-wrap">{m.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
