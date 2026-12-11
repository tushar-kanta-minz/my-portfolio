"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Download, Maximize2, X } from "lucide-react";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

export function AboutSection({ about, resume }) {
  const reducedMotion = useReducedMotionSafe();
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen]);

  const resumeHref = resume?.fileUrl || "/resume/Tushar_Kanta_Minz_Resume.pdf";
  const resumeDownload = resume?.fileName || "Resume.pdf";
  const downloadHref = resumeHref.startsWith("/api/uploads/")
    ? `${resumeHref}?download=1`
    : resumeHref;

  const rawHeading = String(about?.heading || "ABOUT ME").trim();
  const words = rawHeading.split(/\s+/);
  const lastWord = words.length > 1 ? words.pop() : "";
  const leadingHeading = words.join(" ");

  const cards = about?.cards || [];

  const handleImagePointerMove = (e) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (py - 0.5) * -10,
      ry: (px - 0.5) * 10,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleImagePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <section
      id="about"
      className="relative lg:min-h-screen flex items-center pt-22 pb-10 sm:pt-24 sm:pb-12 bg-[#080909] overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 left-[-10%] w-[480px] h-[480px] rounded-full theme-halo opacity-55"
      />

      <div className="relative z-10 w-full px-5 sm:px-8 lg:px-14 xl:px-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Fits cleanly inside single window */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6 space-y-4"
          >
            <div className="space-y-1.5">
              {about?.eyebrow && (
                <p className="text-[11px] font-mono-code uppercase tracking-[0.22em] text-[#D6A45C]">
                  {about.eyebrow}
                </p>
              )}
              <h2 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold tracking-tight uppercase leading-[1.02] text-[#F5F3EF]">
                {leadingHeading}{" "}
                {lastWord && (
                  <span className="text-[#D6A45C] drop-shadow-[0_0_22px_rgba(214,164,92,0.3)]">
                    {lastWord}
                  </span>
                )}
              </h2>
            </div>

            <div className="space-y-3">
              {(about?.paragraphs || []).slice(0, 3).map((paragraph, index) => (
                <p
                  key={index}
                  className={`leading-relaxed ${
                    index === 0
                      ? "text-sm sm:text-base text-[#F5F3EF]/92"
                      : "text-xs sm:text-sm text-[#999999]"
                  }`}
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Info Boxes */}
            {cards.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {cards.map((card, idx) => {
                  const spanTwo = cards.length % 2 === 1 && idx === cards.length - 1;
                  return (
                    <div
                      key={`${card.label}-${idx}`}
                      className={`p-3.5 sm:p-4 rounded-xl bg-[#141414]/90 border border-[#F5F3EF]/10 hover:border-[#D6A45C]/55 transition-colors ${
                        spanTwo ? "sm:col-span-2" : ""
                      }`}
                    >
                      <span className="block text-[10px] font-mono-code uppercase tracking-[0.18em] text-[#E8C99A] mb-1">
                        {card.label}
                      </span>
                      <p className="text-sm sm:text-base font-semibold text-[#F5F3EF]">
                        {card.title}
                      </p>
                      {card.detail && (
                        <p className="text-xs text-[#999999] mt-0.5 leading-snug">
                          {card.detail}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-1 flex flex-wrap items-center gap-4">
              <a
                href={downloadHref}
                download={resumeDownload}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium glass-panel text-[#F5F3EF] hover:border-[#D6A45C] hover:text-[#D6A45C] transition-all"
              >
                <Download className="w-3.5 h-3.5 text-[#D6A45C]" />
                <span>Resume / CV</span>
              </a>

              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#E8C99A] hover:text-[#D6A45C] transition-colors"
              >
                <span>Start a conversation</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </motion.div>

          {/* Right Column: Interactive 3D-Tilt & Lightbox Uploadable About Image */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6"
            style={{ perspective: "1000px" }}
          >
            <div
              ref={cardRef}
              onPointerMove={handleImagePointerMove}
              onPointerLeave={handleImagePointerLeave}
              onClick={() => about?.image && setLightboxOpen(true)}
              role={about?.image ? "button" : undefined}
              tabIndex={about?.image ? 0 : undefined}
              onKeyDown={(e) => {
                if (about?.image && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  setLightboxOpen(true);
                }
              }}
              aria-label={about?.image ? "Inspect About image" : undefined}
              className="group relative w-full max-h-[68vh] aspect-[16/11.5] rounded-3xl overflow-hidden bg-[#141414] border border-[#F5F3EF]/14 hover:border-[#D6A45C]/55 shadow-[0_24px_70px_rgba(0,0,0,0.6)] transition-[transform,border-color] duration-200 ease-out cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A45C]"
              style={{
                transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(
                  2
                )}deg) scale(${tilt.active ? 1.015 : 1})`,
                transformStyle: "preserve-3d",
              }}
            >
              {about?.image ? (
                <>
                  <img
                    src={about.image}
                    alt={about.heading || "About showcase"}
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Interactive pointer spotlight sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                    style={{
                      opacity: tilt.active ? 1 : 0,
                      background: `radial-gradient(circle 280px at ${tilt.gx}% ${tilt.gy}%, rgba(214, 164, 92, 0.22), rgba(232, 201, 154, 0.1) 45%, transparent 75%)`,
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#080909]/65 via-transparent to-transparent"
                  />

                  <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#080909]/72 backdrop-blur-md border border-[#F5F3EF]/15 text-[11px] text-[#F5F3EF] opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-3 h-3 text-[#D6A45C]" />
                    <span>Expand</span>
                  </span>
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-2">
                  <span className="font-annotation text-base text-[#D6A45C]">
                    {about?.annotation || "engineering with intention"}
                  </span>
                  <p className="text-xs text-[#999999]">
                    Upload an About image in the Admin Dashboard to feature it here.
                  </p>
                </div>
              )}

              {about?.annotation && (
                <div className="absolute bottom-3.5 left-3.5 px-3.5 py-1 rounded-full bg-[#080909]/76 backdrop-blur-md border border-[#F5F3EF]/14 text-xs font-annotation text-[#F5F3EF]">
                  {about.annotation}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Lightbox Modal for About Image */}
      <AnimatePresence>
        {lightboxOpen && about?.image && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080909]/85 backdrop-blur-xl"
            role="dialog"
            aria-modal="true"
            aria-label="About image preview"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full rounded-3xl overflow-hidden glass-panel-strong p-2"
            >
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close image preview"
                className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-[#080909]/80 border border-[#F5F3EF]/20 flex items-center justify-center text-[#F5F3EF] hover:border-[#D6A45C]"
              >
                <X className="w-4 h-4" />
              </button>
              <img
                src={about.image}
                alt="About full preview"
                className="w-full max-h-[82vh] object-contain rounded-2xl"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
