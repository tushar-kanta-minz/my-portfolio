"use client";

import { motion } from "framer-motion";
import { SkillLogo } from "@/components/BrandIcon";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

/**
 * Symmetrical 2-column stacked Skills layout where both sides use the
 * exact same uniform card design and fit cleanly inside a single window.
 */
export function SkillsSection({ skillsSection, skillCategories }) {
  const reducedMotion = useReducedMotionSafe();
  const categories = skillCategories || [];

  const splitIndex = Math.ceil(categories.length / 2);
  const leftCategories = categories.slice(0, splitIndex);
  const rightCategories = categories.slice(splitIndex);

  const renderCategoryBlock = (category, idx) => (
    <motion.div
      key={category.id}
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.4, delay: idx * 0.05 }}
      className="space-y-3"
    >
      <h3 className="border-l-[3px] border-[#D6A45C] pl-3 text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-[#F5F3EF]">
        {category.name}
      </h3>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {category.skills.map((skill) => (
          <div
            key={skill.id || skill.name}
            className="group flex items-center gap-3 p-3 rounded-xl bg-[#141414]/90 border border-[#F5F3EF]/10 hover:border-[#D6A45C]/60 transition-all"
          >
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-[#202020] border border-white/10 shrink-0 group-hover:scale-105 transition-transform">
              <SkillLogo
                name={skill.name}
                iconKey={skill.iconKey}
                logoUrl={skill.logoUrl}
                brandColor={skill.brandColor}
                className="w-5 h-5"
              />
            </div>
            <div className="min-w-0">
              <span className="block text-xs sm:text-sm font-medium text-[#F5F3EF] group-hover:text-[#D6A45C] transition-colors truncate">
                {skill.name}
              </span>
              {skill.focus && (
                <span className="block text-[10px] text-[#999999] truncate">
                  {skill.focus}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );

  return (
    <section
      id="skills"
      className="relative lg:min-h-screen flex items-center pt-22 pb-10 sm:pt-24 sm:pb-12 bg-[#080909] border-t border-[#F5F3EF]/10 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 right-[-12%] w-[520px] h-[520px] rounded-full theme-halo opacity-45"
      />

      <div className="relative z-10 w-full px-5 sm:px-8 lg:px-14 xl:px-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7 pb-4 border-b border-[#F5F3EF]/10">
          <div>
            <p className="text-[11px] font-mono-code uppercase tracking-[0.22em] text-[#D6A45C] mb-1">
              {skillsSection?.eyebrow}
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#F5F3EF]">
              {skillsSection?.heading}
            </h2>
          </div>
          {skillsSection?.annotation && (
            <span className="font-annotation text-xs sm:text-sm text-[#E8C99A]">
              {skillsSection.annotation}
            </span>
          )}
        </div>

        {/* Symmetrical 2-Column Stacked Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-start">
          <div className="space-y-5">
            {leftCategories.map((cat, idx) => renderCategoryBlock(cat, idx))}
          </div>
          <div className="space-y-5">
            {rightCategories.map((cat, idx) => renderCategoryBlock(cat, idx))}
          </div>
        </div>
      </div>
    </section>
  );
}
