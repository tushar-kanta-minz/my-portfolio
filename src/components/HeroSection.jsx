"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, Download } from "lucide-react";
import { SocialIcon } from "@/components/BrandIcon";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

export function HeroSection({ introReady, personal, resume, socials }) {
  const reducedMotion = useReducedMotionSafe();

  const scrollToProjects = (e) => {
    e.preventDefault();
    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
  };

  const headline = personal.headline || "";
  const accent = personal.headlineAccent || "";
  const mainPart =
    accent && headline.includes(accent) ? headline.replace(accent, "").trim() : headline;

  const resumeHref = resume?.fileUrl || "/resume/Tushar_Kanta_Minz_Resume.pdf";
  const resumeDownload = resume?.fileName || "Resume.pdf";
  const downloadHref = resumeHref.startsWith("/api/uploads/")
    ? `${resumeHref}?download=1`
    : resumeHref;

  return (
    <section
      id="home"
      className="relative min-h-screen flex flex-col justify-between pt-24 pb-8 sm:pt-28 sm:pb-10 overflow-hidden bg-transparent"
    >
      {/* Top Subtle Studio Metadata Row */}
      <div className="relative z-10 w-full px-5 sm:px-8 lg:px-14 xl:px-20 flex items-center justify-between text-[10px] sm:text-[11px] font-mono-code uppercase tracking-[0.22em] text-[#999999]">
        <span className="inline-flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#D6A45C]" />
          <span>01 / Presence</span>
        </span>
      </div>

      {/* Hero Editorial Copy positioned cleanly on the left so background portrait stays visible */}
      <div className="relative z-10 w-full px-5 sm:px-8 lg:px-14 xl:px-20 my-auto py-8">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl flex flex-col items-start text-left"
        >
          {personal.editorialNote && (
            <span className="font-annotation text-sm sm:text-base text-[#D6A45C]/90 mb-3 tracking-wide">
              {personal.editorialNote}
            </span>
          )}

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel text-xs text-[#F5F3EF]/90 mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D6A45C]" />
            <span>{personal.designation}</span>
          </div>

          <p className="text-xs sm:text-sm uppercase tracking-[0.26em] text-[#E8C99A] font-semibold mb-2.5">
            {personal.name}
          </p>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-[4.25rem] font-semibold tracking-tight leading-[1.06] text-[#F5F3EF] mb-5">
            {mainPart}{" "}
            {accent && (
              <span className="font-script font-normal text-[#D6A45C] text-[1.12em] inline-block pr-1">
                {accent}
              </span>
            )}
          </h1>

          <p className="max-w-xl text-base sm:text-lg leading-relaxed text-[#F5F3EF]/80 mb-8">
            {personal.description}
          </p>

          <div className="flex flex-wrap items-center gap-3.5 mb-7">
            <a
              href="#projects"
              onClick={scrollToProjects}
              className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full text-sm font-semibold bg-[#D6A45C] text-[#080909] shadow-[0_10px_30px_rgba(214,164,92,0.26)] hover:bg-[#E2B26B] hover:shadow-[0_14px_38px_rgba(214,164,92,0.38)] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A45C]"
            >
              <span>{personal.ctaPrimaryLabel || "View Projects"}</span>
              <ArrowDownRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>

            <a
              href={downloadHref}
              download={resumeDownload}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium text-[#F5F3EF] glass-panel hover:border-[#E8C99A] hover:text-[#F5F3EF] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C99A]"
            >
              <Download className="w-4 h-4 text-[#D6A45C]" />
              <span>{personal.ctaSecondaryLabel || "Download Resume"}</span>
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {(socials || []).map((item) => (
              <a
                key={item.id}
                href={item.url}
                target={item.id === "email" ? undefined : "_blank"}
                rel={item.id === "email" ? undefined : "noopener noreferrer"}
                aria-label={item.label}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full glass-panel text-[#F5F3EF]/88 hover:text-[#D6A45C] hover:border-[#D6A45C]/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A45C]"
              >
                <SocialIcon id={item.id} className="w-3.5 h-3.5" />
                <span className="text-xs">{item.label}</span>
              </a>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom Scroll Cue */}
      <div className="relative z-10 w-full px-5 sm:px-8 lg:px-14 xl:px-20">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#F5F3EF]/12 pt-4 text-xs text-[#999999]">
          <span className="text-center sm:text-left">{personal.availability}</span>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="inline-flex items-center gap-2 text-[#D6A45C] hover:text-[#E8C99A] transition-colors shrink-0"
          >
            <span className="uppercase tracking-[0.16em] text-[11px]">Scroll</span>
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#D6A45C] animate-bounce" />
          </a>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 sm:h-52 z-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(8,9,9,0) 0%, rgba(8,9,9,0.68) 62%, #080909 100%)",
        }}
      />
    </section>
  );
}
