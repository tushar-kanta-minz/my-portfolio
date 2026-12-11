"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

const SESSION_KEY = "portfolio_intro_seen_v3";

export function IntroOverlay({ onComplete }) {
  const prefersReducedMotion = useReducedMotionSafe();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const alreadySeen = window.sessionStorage.getItem(SESSION_KEY) === "1";
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (alreadySeen || reduced) {
      const skipTimer = window.setTimeout(() => {
        setVisible(false);
        onComplete?.();
      }, 0);
      return () => window.clearTimeout(skipTimer);
    }

    window.sessionStorage.setItem(SESSION_KEY, "1");

    const exitTimer = window.setTimeout(() => {
      setVisible(false);
    }, 760);

    const doneTimer = window.setTimeout(() => {
      onComplete?.();
    }, 980);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  if (prefersReducedMotion) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="cinematic-intro"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#080909] overflow-hidden"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.55 }}
            animate={{ opacity: [0, 0.9, 0.5], scale: [0.55, 1.2, 1] }}
            transition={{ duration: 0.75, ease: "easeOut" }}
            className="absolute w-72 h-72 rounded-full pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, rgba(214,164,92,0.28) 0%, rgba(232,201,154,0.12) 44%, rgba(8,9,9,0) 72%)",
              filter: "blur(14px)",
            }}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.68, rotate: -18 }}
            animate={{ opacity: [0, 0.55, 0], scale: 1.35, rotate: 24 }}
            transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
            className="absolute w-32 h-32 rounded-full border border-[#D6A45C]/45 pointer-events-none"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.3 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex items-center justify-center"
          >
            <span className="w-3 h-3 rounded-full bg-[#D6A45C] shadow-[0_0_24px_rgba(214,164,92,0.85)]" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
