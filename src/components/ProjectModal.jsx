"use client";

import { useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, X } from "lucide-react";
import { SocialIcon } from "@/components/BrandIcon";

/**
 * Detailed Project Inspection Modal inspired by the dark studio card view.
 */
export function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;

    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#080909]/72 backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl glass-panel-strong shadow-[0_30px_90px_rgba(0,0,0,0.8)]"
          >
            {/* Top Bar */}
            <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-[#141414]/90 backdrop-blur-md border-b border-[#F5F3EF]/10">
              <div className="flex items-center gap-3">
                <span className="font-mono-code text-xs text-[#D6A45C]">
                  {project.index}
                </span>
                <span className="w-1 h-1 rounded-full bg-[#999999]/50" />
                <span className="text-xs uppercase tracking-[0.16em] text-[#999999]">
                  {project.category} • {project.year}
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#202020] border border-[#F5F3EF]/15 text-[#F5F3EF] hover:border-[#D6A45C]/60 hover:text-[#F5F3EF] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A45C]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Cover Visual */}
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#080909]">
              <Image
                src={project.image}
                alt={project.title}
                fill
                sizes="(max-width: 768px) 95vw, 768px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent" />
            </div>

            {/* Content Body */}
            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <p className="font-annotation text-sm text-[#F5F3EF] mb-1">
                  {project.subtitle}
                </p>
                <h3
                  id="modal-project-title"
                  className="text-2xl sm:text-3xl font-semibold text-[#F5F3EF] tracking-tight"
                >
                  {project.title}
                </h3>
              </div>

              <p className="text-sm sm:text-base leading-relaxed text-[#F5F3EF]/85">
                {project.longDescription || project.description}
              </p>

              {/* Architectural Highlights */}
              {project.highlights?.length > 0 && (
                <div className="space-y-2.5 pt-2">
                  <h4 className="text-xs font-mono-code uppercase tracking-[0.18em] text-[#D6A45C]">
                    Key Architecture & Notes
                  </h4>
                  <ul className="space-y-2">
                    {project.highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-[#999999]"
                      >
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#D6A45C] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Additional Project Gallery */}
              {project.gallery?.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-mono-code uppercase tracking-[0.18em] text-[#D6A45C]">
                    Gallery
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {project.gallery.map((item, idx) => (
                      <a
                        key={idx}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative aspect-[16/10] rounded-xl overflow-hidden border border-[#F5F3EF]/12 bg-[#080909]"
                      >
                        <img
                          src={item.url}
                          alt={item.caption || `${project.title} preview ${idx + 1}`}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Tech Stack */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-mono-code uppercase tracking-[0.18em] text-[#999999]">
                  Stack
                </h4>
                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 rounded-full text-xs font-medium bg-[#202020] border border-[#F5F3EF]/15 text-[#F5F3EF]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Links */}
              <div className="pt-4 border-t border-[#F5F3EF]/12 flex flex-wrap items-center gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-[#D6A45C] text-[#080909] hover:bg-[#E2B26B] transition-colors"
                  >
                    <span>Live Demo</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium bg-[#202020] border border-[#F5F3EF]/20 text-[#F5F3EF] hover:border-[#D6A45C]/60 hover:text-[#F5F3EF] transition-colors"
                  >
                    <SocialIcon id="github" className="w-4 h-4" />
                    <span>View Source</span>
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
