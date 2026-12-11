"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  List,
  Orbit,
} from "lucide-react";
import { SocialIcon } from "@/components/BrandIcon";
import { ProjectModal } from "@/components/ProjectModal";
import { useReducedMotionSafe, useViewportTier } from "@/hooks/useReducedMotionSafe";

const ThreeStarfield = dynamic(
  () => import("@/components/ThreeStarfield").then((mod) => mod.ThreeStarfield),
  { ssr: false }
);

export function ProjectsUniverse({ projectsSection, projects = [] }) {
  const reducedMotion = useReducedMotionSafe();
  const tier = useViewportTier();

  const [viewMode, setViewMode] = useState("universe");
  const [selectedProject, setSelectedProject] = useState(null);
  const [frontIndex, setFrontIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const orbitAngleRef = useRef(0);
  const velocityRef = useRef(0.0028);
  const targetOffsetRef = useRef(0);
  const isHoveredRef = useRef(false);
  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    moved: 0,
  });
  const tiltRef = useRef({ x: 0, y: 0 });

  const effectiveMode =
    reducedMotion || tier === "mobile"
      ? viewMode === "universe"
        ? "list"
        : viewMode
      : viewMode;

  useEffect(() => {
    isHoveredRef.current = isHovered;
  }, [isHovered]);

  const stepToIndex = useCallback(
    (idx) => {
      if (!projects.length) return;
      const n = projects.length;
      const step = (Math.PI * 2) / n;
      const desired = -idx * step;
      let diff = desired - orbitAngleRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      targetOffsetRef.current = orbitAngleRef.current + diff;
      velocityRef.current = diff * 0.08;
      setFrontIndex(idx);
    },
    [projects.length]
  );

  useEffect(() => {
    if (effectiveMode !== "universe" || reducedMotion || !projects.length) return;

    let rafId = 0;
    let isVisible = true;

    const stage = stageRef.current;
    if (!stage) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(stage);

    const n = projects.length;
    const baseAutoSpeed = 0.0024;

    const animate = (now) => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = now * 0.001;

      if (!dragRef.current.active) {
        if (isHoveredRef.current) {
          velocityRef.current *= 0.84;
        } else {
          velocityRef.current += (baseAutoSpeed - velocityRef.current) * 0.04;
        }
        orbitAngleRef.current += velocityRef.current;
      }

      // Tighter orbit radii so the entire Projects section + HUD fits in a single window
      const stageW = stage.clientWidth || 1000;
      const rx = Math.min(stageW * 0.29, tier === "tablet" ? 210 : 300);
      const rz = tier === "tablet" ? 140 : 185;
      const ry = tier === "tablet" ? 24 : 32;

      let closestIdx = 0;
      let maxZ = -Infinity;

      for (let i = 0; i < n; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const baseTheta = (i / n) * Math.PI * 2;
        const theta = baseTheta + orbitAngleRef.current;

        const x = Math.sin(theta) * rx;
        const z = Math.cos(theta) * rz;
        const y =
          Math.sin(theta * 1.4 + i * 1.2) * ry +
          Math.sin(t * 0.8 + i) * 6 +
          tiltRef.current.y * 10;

        const depth = (z + rz) / (2 * rz);
        const projectScale = projects[i].scale || 1;
        const scale = (0.6 + depth * 0.36) * projectScale;
        const opacity = 0.36 + depth * 0.64;
        const rotY = -Math.sin(theta) * 16 + tiltRef.current.x * 5;
        const rotX = Math.cos(theta) * 3.5 - tiltRef.current.y * 4;
        const zIndex = Math.round(depth * 100);

        if (z > maxZ) {
          maxZ = z;
          closestIdx = i;
        }

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(
          1
        )}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(
          1
        )}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        el.style.filter = depth < 0.36 ? `blur(${((0.36 - depth) * 2.1).toFixed(2)}px)` : "none";
      }

      setFrontIndex((prev) => (prev !== closestIdx ? closestIdx : prev));
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [effectiveMode, reducedMotion, projects, tier]);

  const handleStagePointerDown = (e) => {
    if (effectiveMode !== "universe") return;
    if (e.target.closest("a, button")) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      moved: 0,
    };
  };

  const handleStagePointerMove = (e) => {
    if (effectiveMode !== "universe") return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (rect) {
      tiltRef.current = {
        x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
        y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
      };
    }

    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    dragRef.current.lastX = e.clientX;
    dragRef.current.moved += Math.abs(dx);
    const deltaAngle = dx * 0.0052;
    orbitAngleRef.current += deltaAngle;
    velocityRef.current = deltaAngle * 0.85;
  };

  const handleStagePointerUp = () => {
    dragRef.current.active = false;
  };

  const activeFrontProject = projects[frontIndex] || projects[0];

  return (
    <section
      id="projects"
      className="relative lg:min-h-screen flex flex-col justify-center pt-22 pb-10 sm:pt-24 sm:pb-12 bg-[#080909] border-t border-[#F5F3EF]/10 studio-grid overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#080909] to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#080909] to-transparent z-10"
      />

      <div className="relative z-20 w-full px-5 sm:px-8 lg:px-14 xl:px-20">
        {/* Compact Header + Switcher so Header & Orbit fit cleanly in one window */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <p className="text-[11px] font-mono-code uppercase tracking-[0.22em] text-[#D6A45C]">
                {projectsSection?.eyebrow}
              </p>
              <span className="hidden sm:inline font-annotation text-xs text-[#E8C99A]/85">
                {projectsSection?.annotation}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#F5F3EF] mb-1">
              {projectsSection?.heading}
            </h2>
            <p className="max-w-2xl text-xs sm:text-sm text-[#999999]">
              {projectsSection?.subheading}
            </p>
          </div>

          {!reducedMotion && tier !== "mobile" && (
            <div
              role="group"
              aria-label="Project view mode"
              className="inline-flex items-center gap-1 p-1 rounded-full glass-panel self-start md:self-auto shrink-0"
            >
              <button
                type="button"
                onClick={() => setViewMode("universe")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                  effectiveMode === "universe"
                    ? "bg-[#D6A45C] text-[#080909]"
                    : "text-[#999999] hover:text-[#F5F3EF]"
                }`}
              >
                <Orbit className="w-3.5 h-3.5" />
                <span>Universe</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                  effectiveMode === "list"
                    ? "bg-[#D6A45C] text-[#080909]"
                    : "text-[#999999] hover:text-[#F5F3EF]"
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>List</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {effectiveMode === "universe" && projects.length > 0 ? (
        <div className="relative z-20 w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          <div
            ref={stageRef}
            onPointerDown={handleStagePointerDown}
            onPointerMove={handleStagePointerMove}
            onPointerUp={handleStagePointerUp}
            onPointerCancel={handleStagePointerUp}
            onPointerLeave={() => {
              handleStagePointerUp();
              tiltRef.current = { x: 0, y: 0 };
            }}
            className="relative h-[410px] lg:h-[465px] w-full flex items-center justify-center cursor-grab active:cursor-grabbing select-none overflow-hidden rounded-[1.75rem] glass-panel"
            style={{ perspective: "1200px", transformStyle: "preserve-3d" }}
          >
            <ThreeStarfield orbitAngleRef={orbitAngleRef} />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-[340px] h-[340px] rounded-full theme-halo opacity-75"
            />

            {projects.map((project, idx) => (
              <div
                key={project.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onClick={() => {
                  if (dragRef.current.moved < 8) {
                    setSelectedProject(project);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedProject(project);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Inspect project ${project.title}`}
                className="group absolute w-[235px] lg:w-[270px] rounded-2xl glass-panel-strong hover:border-[#D6A45C]/75 shadow-[0_22px_60px_rgba(0,0,0,0.65)] transition-[border-color,box-shadow] duration-300 cursor-pointer overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A45C]"
                style={{ willChange: "transform, opacity" }}
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#080909]">
                  <img
                    src={project.image}
                    alt={project.title}
                    draggable={false}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/25 to-transparent" />
                  <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-[#080909]/80 border border-[#F5F3EF]/15 text-[10px] font-mono-code text-[#D6A45C]">
                    {project.index}
                  </div>
                  <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-[#080909]/80 border border-[#F5F3EF]/15 text-[10px] text-[#999999]">
                    {project.category}
                  </div>
                </div>

                <div className="p-3.5 space-y-2">
                  <h3 className="text-sm font-semibold text-[#F5F3EF] group-hover:text-[#D6A45C] transition-colors leading-snug truncate">
                    {project.title}
                  </h3>

                  <p className="text-[11px] leading-relaxed text-[#999999] line-clamp-2">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {(project.techStack || []).slice(0, 3).map((tech) => (
                      <span
                        key={tech}
                        className="px-2 py-0.5 rounded-full text-[9px] bg-[#202020] text-[#F5F3EF]/90 border border-[#F5F3EF]/10"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-[#F5F3EF]/10 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} GitHub`}
                          className="p-1.5 rounded-full bg-[#202020] text-[#999999] hover:text-[#D6A45C] transition-colors"
                        >
                          <SocialIcon id="github" className="w-3 h-3" />
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} live demo`}
                          className="p-1.5 rounded-full bg-[#202020] text-[#999999] hover:text-[#E8C99A] transition-colors"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <span className="text-[10px] font-medium text-[#D6A45C]">
                      Inspect →
                    </span>
                  </div>
                </div>
              </div>
            ))}

            {/* Studio HUD Bottom Bar */}
            <div className="absolute bottom-3.5 inset-x-4 sm:inset-x-6 z-30 flex items-center justify-between gap-4 pointer-events-none">
              <div className="pointer-events-auto flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-[#141414]/85 backdrop-blur-md border border-[#F5F3EF]/14">
                <span className="font-mono-code text-xs text-[#D6A45C]">
                  {activeFrontProject?.index}
                </span>
                <span className="text-xs font-medium text-[#F5F3EF] truncate max-w-[180px] sm:max-w-xs">
                  {activeFrontProject?.title}
                </span>
                <span className="hidden sm:inline text-[11px] text-[#999999]">
                  {isHovered ? "• Paused" : "• Orbiting"}
                </span>
              </div>

              <div className="pointer-events-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    stepToIndex((frontIndex - 1 + projects.length) % projects.length)
                  }
                  aria-label="Previous project in orbit"
                  className="p-2 rounded-full bg-[#141414]/85 backdrop-blur-md border border-[#F5F3EF]/14 text-[#F5F3EF] hover:border-[#D6A45C] hover:text-[#D6A45C] transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepToIndex((frontIndex + 1) % projects.length)}
                  aria-label="Next project in orbit"
                  className="p-2 rounded-full bg-[#141414]/85 backdrop-blur-md border border-[#F5F3EF]/14 text-[#F5F3EF] hover:border-[#D6A45C] hover:text-[#D6A45C] transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative z-20 w-full px-5 sm:px-8 lg:px-14 xl:px-20">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {projects.map((project, idx) => (
              <motion.article
                key={project.id}
                initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                onClick={() => setSelectedProject(project)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedProject(project);
                  }
                }}
                role="button"
                tabIndex={0}
                className="group rounded-2xl glass-panel hover:border-[#D6A45C]/60 overflow-hidden cursor-pointer transition-all"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#080909]">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#080909]/80 border border-[#F5F3EF]/18 text-[11px] font-mono-code text-[#D6A45C]">
                    {project.index}
                  </span>
                </div>

                <div className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#999999]">
                    <span>{project.category}</span>
                    <span className="font-mono-code">{project.year}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-[#F5F3EF] group-hover:text-[#D6A45C] transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#999999] leading-relaxed line-clamp-2">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(project.techStack || []).map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-0.5 rounded-full text-[11px] bg-[#202020] text-[#F5F3EF] border border-[#F5F3EF]/10"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="pt-2.5 border-t border-[#F5F3EF]/10 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#202020] text-xs text-[#F5F3EF] hover:text-[#D6A45C]"
                        >
                          <SocialIcon id="github" className="w-3.5 h-3.5" />
                          <span>Code</span>
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#202020] text-xs text-[#F5F3EF] hover:text-[#E8C99A]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Live</span>
                        </a>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#D6A45C]">
                      <Layers className="w-3.5 h-3.5" />
                      <span>Details</span>
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      )}

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
