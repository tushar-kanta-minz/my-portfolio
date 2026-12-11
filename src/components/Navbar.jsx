"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Lock, Menu, X } from "lucide-react";
import { SocialIcon } from "@/components/BrandIcon";
import { portfolioConfig } from "@/data/portfolio";

export function Navbar({ navigation, socials, resume }) {
  const navItems = navigation || portfolioConfig.navigation;
  const socialItems = socials || portfolioConfig.socials;
  const [activeId, setActiveId] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const githubUrl = socialItems.find((s) => s.id === "github")?.url;
  const linkedinUrl = socialItems.find((s) => s.id === "linkedin")?.url;

  const resumeHref = resume?.fileUrl || portfolioConfig.personal.resumePath;
  const resumeDownload = resume?.fileName || portfolioConfig.personal.resumeFileName;
  const downloadHref = resumeHref.startsWith("/api/uploads/")
    ? `${resumeHref}?download=1`
    : resumeHref;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const sectionIds = navItems.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-35% 0px -45% 0px",
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [navItems]);

  const handleNavClick = (e, href, id) => {
    e.preventDefault();
    setMobileOpen(false);
    setActiveId(id);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <header className="fixed top-3.5 left-0 right-0 z-40 px-4 pointer-events-none">
      {/* Compact centered glass pill navbar */}
      <div className="mx-auto w-full max-w-[920px] pointer-events-auto">
        <nav
          aria-label="Primary Navigation"
          className={`flex items-center justify-between gap-3 px-3.5 sm:px-4 py-1.5 rounded-full transition-all duration-300 backdrop-blur-xl ${
            scrolled
              ? "bg-[#141414]/88 border border-[#F5F3EF]/16 shadow-[0_14px_45px_rgba(0,0,0,0.6)]"
              : "bg-[#202020]/62 border border-[#F5F3EF]/12 shadow-[0_8px_30px_rgba(0,0,0,0.42)]"
          }`}
        >
          {/* Compact Home Pulse Indicator */}
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, "#home", "home")}
            className="flex items-center gap-2 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A45C] rounded-full px-1.5 py-1 shrink-0"
            aria-label="Scroll to top"
          >
            <span className="w-2 h-2 rounded-full bg-[#D6A45C] shadow-[0_0_10px_rgba(214,164,92,0.8)] group-hover:scale-110 transition-transform" />
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#F5F3EF]/90 font-medium">
              Portfolio
            </span>
          </a>

          {/* Compact Desktop Links */}
          <ul className="hidden lg:flex items-center gap-0.5">
            {navItems.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href, item.id)}
                    className={`relative px-2.5 py-1 text-[11px] uppercase tracking-[0.1em] font-medium rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A45C] ${
                      isActive
                        ? "text-[#080909]"
                        : "text-[#999999] hover:text-[#F5F3EF]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#D6A45C]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Compact Right Actions */}
          <div className="hidden lg:flex items-center gap-1 shrink-0">
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="p-1.5 rounded-full text-[#999999] hover:text-[#D6A45C] hover:bg-[#202020]/80 transition-colors"
              >
                <SocialIcon id="github" className="w-3.5 h-3.5" />
              </a>
            )}
            {linkedinUrl && (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="p-1.5 rounded-full text-[#999999] hover:text-[#E8C99A] hover:bg-[#202020]/80 transition-colors"
              >
                <SocialIcon id="linkedin" className="w-3.5 h-3.5" />
              </a>
            )}
            <a
              href={downloadHref}
              download={resumeDownload}
              className="ml-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium text-[#F5F3EF] bg-[#202020]/90 border border-[#F5F3EF]/15 hover:border-[#D6A45C] hover:text-[#D6A45C] transition-all"
            >
              <Download className="w-3 h-3 text-[#D6A45C]" />
              <span>Resume</span>
            </a>
            <Link
              href="/admin"
              aria-label="Admin Dashboard"
              title="Admin Dashboard"
              className="p-1.5 rounded-full text-[#999999] hover:text-[#F5F3EF] hover:bg-[#202020]/80 transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Mobile / Tablet Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#202020]/90 border border-[#F5F3EF]/14 text-[#F5F3EF] hover:border-[#D6A45C] transition-colors"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
          >
            <AnimatePresence mode="wait" initial={false}>
              {mobileOpen ? (
                <motion.span
                  key="close"
                  initial={{ opacity: 0, rotate: -90 }}
                  animate={{ opacity: 1, rotate: 0 }}
                  exit={{ opacity: 0, rotate: 90 }}
                  transition={{ duration: 0.16 }}
                >
                  <X className="w-4 h-4" />
                </motion.span>
              ) : (
                <motion.span
                  key="menu"
                  initial={{ opacity: 0, rotate: 90 }}
                  animate={{ opacity: 1, rotate: 0 }}
                  exit={{ opacity: 0, rotate: -90 }}
                  transition={{ duration: 0.16 }}
                >
                  <Menu className="w-4 h-4" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </nav>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden mt-2.5 p-4 rounded-3xl bg-[#141414]/95 backdrop-blur-2xl border border-[#F5F3EF]/14 shadow-[0_20px_50px_rgba(0,0,0,0.75)]"
            >
              <ul className="flex flex-col gap-1">
                {navItems.map((item, idx) => {
                  const isActive = activeId === item.id;
                  return (
                    <motion.li
                      key={item.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.04 }}
                    >
                      <a
                        href={item.href}
                        onClick={(e) => handleNavClick(e, item.href, item.id)}
                        className={`flex items-center justify-between px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-[#D6A45C]/18 text-[#F5F3EF] border border-[#D6A45C]/40"
                            : "text-[#F5F3EF]/85 hover:bg-[#202020]/70"
                        }`}
                      >
                        <span>{item.label}</span>
                        <span className="text-[11px] font-mono-code text-[#999999]">
                          0{idx + 1}
                        </span>
                      </a>
                    </motion.li>
                  );
                })}
              </ul>

              <div className="mt-4 pt-3 border-t border-[#F5F3EF]/12 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {githubUrl && (
                    <a
                      href={githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub profile"
                      className="p-2.5 rounded-full bg-[#202020] text-[#F5F3EF] hover:text-[#D6A45C] border border-[#F5F3EF]/12"
                    >
                      <SocialIcon id="github" className="w-4 h-4" />
                    </a>
                  )}
                  {linkedinUrl && (
                    <a
                      href={linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn profile"
                      className="p-2.5 rounded-full bg-[#202020] text-[#F5F3EF] hover:text-[#E8C99A] border border-[#F5F3EF]/12"
                    >
                      <SocialIcon id="linkedin" className="w-4 h-4" />
                    </a>
                  )}
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Admin Dashboard"
                    className="p-2.5 rounded-full bg-[#202020] text-[#999999] hover:text-[#F5F3EF] border border-[#F5F3EF]/12"
                  >
                    <Lock className="w-4 h-4" />
                  </Link>
                </div>

                <a
                  href={downloadHref}
                  download={resumeDownload}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#D6A45C] text-[#080909] hover:bg-[#E2B26B] transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Resume</span>
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
