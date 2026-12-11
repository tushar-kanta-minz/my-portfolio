"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  Check,
  Code2,
  ExternalLink,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Settings,
  Share2,
  Sparkles,
  User,
} from "lucide-react";
import {
  OverviewPanel,
  SocialLinksPanel,
  WebsiteSettingsPanel,
} from "@/components/admin/OverviewPanel";
import { MediaLibraryPanel } from "@/components/admin/MediaLibraryPanel";
import { HeroSettingsPanel, ResumePanel } from "@/components/admin/MediaPanels";
import { AboutPanel, ContactFooterPanel } from "@/components/admin/ContentPanels";
import {
  AchievementsPanel,
  ProjectsPanel,
  SkillsPanel,
} from "@/components/admin/CollectionPanels";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "hero", label: "Homepage", icon: Sparkles },
  { id: "about", label: "About Me", icon: User },
  { id: "media", label: "Background & Portrait", icon: ImageIcon },
  { id: "resume", label: "Resume PDF", icon: FileText },
  { id: "skills", label: "Skills", icon: Code2 },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "achievements", label: "Achievements", icon: Award },
  { id: "socials", label: "Social Links", icon: Share2 },
  { id: "contact", label: "Contact & Inbox", icon: Mail },
  { id: "settings", label: "Website Settings", icon: Settings },
];

export function AdminDashboard({ initialData, user }) {
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const [activeTab, setActiveTab] = useState("overview");
  const [toast, setToast] = useState(null);

  const notify = (type, message) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 3800);
  };

  const refreshData = async () => {
    const res = await fetch("/api/admin/portfolio", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to refresh portfolio data.");
    const fresh = await res.json();
    setData(fresh);
    return fresh;
  };

  const handleSaveSetting = async (key, value) => {
    const res = await fetch("/api/admin/portfolio", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    });
    const out = await res.json();
    if (!res.ok || !out.ok) {
      throw new Error(out.error || "Failed to save setting.");
    }
    await refreshData();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#080909] text-[#F5F3EF]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#080909]/85 backdrop-blur-xl border-b border-[#F5F3EF]/14 px-4 sm:px-8 lg:px-12 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D6A45C]" />
            <div>
              <h1 className="text-base sm:text-lg font-semibold text-[#F5F3EF]">
                Portfolio CMS Console
              </h1>
              <p className="text-[11px] text-[#999999]">Signed in as {user}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full glass-panel text-xs font-medium text-[#F5F3EF] hover:border-[#D6A45C] transition-colors"
            >
              <span>View Live Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#202020] border border-[#F5F3EF]/18 text-xs text-[#F5F3EF] hover:border-[#D6A45C]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Shell */}
      <div className="w-full px-4 sm:px-8 lg:px-12 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* 11-Section Sidebar Navigation */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24">
            <nav
              aria-label="Admin sections"
              className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0"
            >
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                      active
                        ? "bg-[#D6A45C] text-[#080909]"
                        : "glass-panel text-[#999999] hover:text-[#F5F3EF]"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Active Editor Panel */}
          <main className="lg:col-span-9 min-w-0">
            {toast && (
              <div
                role="status"
                className={`mb-6 p-4 rounded-2xl border text-xs sm:text-sm flex items-center gap-2.5 ${
                  toast.type === "success"
                    ? "bg-[#D6A45C]/12 border-[#D6A45C]/45 text-[#F5F3EF]"
                    : "bg-[#202020] border-red-400/50 text-red-200"
                }`}
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>{toast.message}</span>
              </div>
            )}

            {activeTab === "overview" && (
              <OverviewPanel data={data} onNavigate={setActiveTab} />
            )}
            {activeTab === "hero" && (
              <HeroSettingsPanel
                data={data}
                onSaveSetting={handleSaveSetting}
                notify={notify}
              />
            )}
            {activeTab === "about" && (
              <AboutPanel
                data={data}
                onSaveSetting={handleSaveSetting}
                notify={notify}
              />
            )}
            {activeTab === "media" && (
              <MediaLibraryPanel
                data={data}
                onSaveSetting={handleSaveSetting}
                onRefresh={refreshData}
                notify={notify}
              />
            )}
            {activeTab === "resume" && (
              <ResumePanel
                data={data}
                onSaveSetting={handleSaveSetting}
                notify={notify}
              />
            )}
            {activeTab === "skills" && (
              <SkillsPanel data={data} onRefresh={refreshData} notify={notify} />
            )}
            {activeTab === "projects" && (
              <ProjectsPanel data={data} onRefresh={refreshData} notify={notify} />
            )}
            {activeTab === "achievements" && (
              <AchievementsPanel
                data={data}
                onRefresh={refreshData}
                notify={notify}
              />
            )}
            {activeTab === "socials" && (
              <SocialLinksPanel
                data={data}
                onSaveSetting={handleSaveSetting}
                notify={notify}
              />
            )}
            {activeTab === "contact" && (
              <ContactFooterPanel
                data={data}
                onSaveSetting={handleSaveSetting}
                notify={notify}
              />
            )}
            {activeTab === "settings" && (
              <WebsiteSettingsPanel
                data={data}
                onSaveSetting={handleSaveSetting}
                notify={notify}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
