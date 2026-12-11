"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award, Calendar, ExternalLink, FileText, X } from "lucide-react";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

/**
 * Compact Achievements & Certificates showcase connected to the Admin backend.
 */
export function AchievementsSection({ achievementsSection, achievements }) {
  const reducedMotion = useReducedMotionSafe();
  const [activeCertificate, setActiveCertificate] = useState(null);

  useEffect(() => {
    if (!activeCertificate) return;
    const onKey = (e) => {
      if (e.key === "Escape") setActiveCertificate(null);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeCertificate]);

  const items = achievements || [];

  return (
    <section
      id="achievements"
      className="relative py-20 sm:py-24 bg-[#080909] border-t border-[#F5F3EF]/10 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 left-[-10%] w-[480px] h-[480px] rounded-full theme-halo opacity-35"
      />

      <div className="relative z-10 w-full px-5 sm:px-8 lg:px-14 xl:px-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-5 border-b border-[#F5F3EF]/10">
          <div>
            <p className="text-[11px] font-mono-code uppercase tracking-[0.22em] text-[#D6A45C] mb-1.5">
              {achievementsSection?.eyebrow || "04 — Recognition & Credentials"}
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#F5F3EF] mb-1.5">
              {achievementsSection?.heading || "Achievements & Certificates"}
            </h2>
            <p className="max-w-2xl text-xs sm:text-sm text-[#999999]">
              {achievementsSection?.subheading ||
                "Verified milestones across internships, hackathons, coursework, and engineering competitions."}
            </p>
          </div>
          {achievementsSection?.annotation && (
            <span className="font-annotation text-xs sm:text-sm text-[#E8C99A]">
              {achievementsSection.annotation}
            </span>
          )}
        </div>

        {items.length === 0 ? (
          <div className="p-8 rounded-2xl glass-panel text-center text-sm text-[#999999]">
            No achievements published yet. Upload certificates from the Admin Dashboard to showcase them here.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {items.map((item, idx) => {
              const isPdf =
                item.certificateType === "application/pdf" ||
                String(item.certificateUrl || "").toLowerCase().endsWith(".pdf");
              const hasCert = Boolean(item.certificateUrl);

              return (
                <motion.article
                  key={item.id || idx}
                  initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.45, delay: idx * 0.04 }}
                  className="group flex flex-col justify-between rounded-2xl glass-panel hover:border-[#D6A45C]/55 overflow-hidden transition-all duration-300"
                >
                  {/* Compact Certificate Preview Banner */}
                  {hasCert ? (
                    <button
                      type="button"
                      onClick={() => setActiveCertificate(item)}
                      className="relative h-32 w-full bg-[#141414] overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A45C]"
                      aria-label={`Preview certificate for ${item.title}`}
                    >
                      {isPdf ? (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 bg-[#141414] px-4">
                          <div className="w-9 h-9 rounded-xl bg-[#D6A45C]/15 border border-[#D6A45C]/35 flex items-center justify-center text-[#D6A45C]">
                            <FileText className="w-4 h-4" />
                          </div>
                          <span className="text-[11px] font-medium text-[#F5F3EF]">
                            PDF Certificate
                          </span>
                          <span className="text-[10px] text-[#999999] truncate max-w-full">
                            {item.certificateName || "Click to inspect"}
                          </span>
                        </div>
                      ) : (
                        <>
                          <img
                            src={item.certificateUrl}
                            alt={`${item.title} certificate`}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent opacity-70" />
                        </>
                      )}

                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-[#080909]/80 border border-[#F5F3EF]/15 text-[9px] uppercase tracking-wider text-[#D6A45C]">
                        {item.category || "Certificate"}
                      </span>
                    </button>
                  ) : (
                    <div className="px-4 pt-4 flex items-center justify-between">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#202020] border border-[#F5F3EF]/12 text-[#D6A45C]">
                        <Award className="w-4 h-4" />
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#202020] border border-[#F5F3EF]/12 text-[9px] uppercase tracking-wider text-[#E8C99A]">
                        {item.category || "Achievement"}
                      </span>
                    </div>
                  )}

                  {/* Compact Card Details */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#999999]">
                        <span className="font-medium text-[#E8C99A] truncate">
                          {item.organization}
                        </span>
                        {item.issueDate && (
                          <span className="inline-flex items-center gap-1 font-mono-code shrink-0">
                            <Calendar className="w-3 h-3 text-[#D6A45C]" />
                            {item.issueDate}
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm sm:text-base font-semibold text-[#F5F3EF] group-hover:text-[#D6A45C] transition-colors line-clamp-1">
                        {item.title}
                      </h3>

                      {item.description && (
                        <p className="text-xs text-[#999999] leading-relaxed line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </div>

                    {(hasCert || item.credentialUrl) && (
                      <div className="pt-2.5 border-t border-[#F5F3EF]/10 flex items-center justify-between gap-2">
                        {hasCert ? (
                          <button
                            type="button"
                            onClick={() => setActiveCertificate(item)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#D6A45C] hover:text-[#F5F3EF] transition-colors"
                          >
                            <span>View</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        ) : (
                          <span />
                        )}
                        <div className="flex items-center gap-3">
                          {item.credentialUrl && (
                            <a
                              href={item.credentialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] text-[#E8C99A] hover:text-[#D6A45C] transition-colors"
                            >
                              Verify
                            </a>
                          )}
                          {hasCert && (
                            <a
                              href={`${item.certificateUrl}${
                                item.certificateUrl.startsWith("/api/uploads/")
                                  ? "?download=1"
                                  : ""
                              }`}
                              download={item.certificateName || undefined}
                              className="text-[11px] text-[#999999] hover:text-[#F5F3EF] transition-colors"
                            >
                              Download
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Certificate Preview Modal */}
      <AnimatePresence>
        {activeCertificate && (
          <motion.div
            key="cert-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveCertificate(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#080909]/85 backdrop-blur-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl glass-panel-strong overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#F5F3EF]/12">
                <div>
                  <h3 id="cert-modal-title" className="text-base sm:text-lg font-semibold text-[#F5F3EF]">
                    {activeCertificate.title}
                  </h3>
                  <p className="text-xs text-[#999999]">
                    {activeCertificate.organization}
                    {activeCertificate.issueDate ? ` • ${activeCertificate.issueDate}` : ""}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveCertificate(null)}
                  aria-label="Close certificate preview"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#202020] border border-[#F5F3EF]/15 text-[#F5F3EF] hover:border-[#D6A45C]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-auto bg-[#080909] p-4 flex items-center justify-center min-h-[340px]">
                {activeCertificate.certificateType === "application/pdf" ||
                String(activeCertificate.certificateUrl || "").toLowerCase().endsWith(".pdf") ? (
                  <iframe
                    src={activeCertificate.certificateUrl}
                    title={activeCertificate.title}
                    className="w-full h-[70vh] rounded-xl border border-[#F5F3EF]/15 bg-white"
                  />
                ) : (
                  <img
                    src={activeCertificate.certificateUrl}
                    alt={activeCertificate.title}
                    className="max-w-full max-h-[72vh] object-contain rounded-xl"
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
