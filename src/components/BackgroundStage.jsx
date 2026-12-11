"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotionSafe, useViewportTier } from "@/hooks/useReducedMotionSafe";

/**
 * Previous full-screen particle matrix overlay layered directly over the
 * Hero background photograph, smoothly fading into #080909 after Home.
 */
export function BackgroundStage({ backdrop, ready = true, showParticles = true }) {
  const reducedMotion = useReducedMotionSafe();
  const tier = useViewportTier();

  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false, tiltX: 0, tiltY: 0 });
  const scrollFadeRef = useRef(1);
  const [imageLoaded, setImageLoaded] = useState(false);

  const imageSrc = backdrop?.image;

  // Scroll fade out after Home -> plain dark background
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateScrollFade = () => {
      const vh = window.innerHeight || 800;
      const y = window.scrollY || 0;
      const progress = Math.max(0, Math.min(1, (y - vh * 0.12) / (vh * 0.85)));
      const opacity = 1 - progress * progress * (3 - 2 * progress);
      scrollFadeRef.current = opacity;
      stage.style.opacity = opacity.toFixed(3);
    };

    updateScrollFade();
    window.addEventListener("scroll", updateScrollFade, { passive: true });
    window.addEventListener("resize", updateScrollFade, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateScrollFade);
      window.removeEventListener("resize", updateScrollFade);
    };
  }, [imageSrc, backdrop?.enabled]);

  // Previous structured square/dot particle lattice directly OVER the Hero photo
  useEffect(() => {
    if (reducedMotion || !showParticles || !backdrop?.enabled || !imageSrc) return;

    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let rafId = 0;
    let particles = [];
    let dustMotes = [];
    let revealStart = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth || 1280;
    let height = window.innerHeight || 800;

    const stepSize = tier === "mobile" ? 10 : tier === "tablet" ? 8 : 7;
    const dustCount = tier === "mobile" ? 24 : tier === "tablet" ? 42 : 68;

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = imageSrc;

    const buildParticles = () => {
      width = stage.clientWidth || window.innerWidth || 1280;
      height = stage.clientHeight || window.innerHeight || 800;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      particles = [];
      dustMotes = [];

      for (let i = 0; i < dustCount; i++) {
        dustMotes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.2,
          vy: -0.14 - Math.random() * 0.26,
          r: 0.7 + Math.random() * 1.35,
          alpha: 0.16 + Math.random() * 0.42,
          phase: Math.random() * Math.PI * 2,
          isChampagne: i % 3 === 0,
        });
      }

      if (!img.complete || img.naturalWidth === 0) return;

      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const offCtx = off.getContext("2d");
      if (!offCtx) return;

      const imgAspect = img.naturalWidth / img.naturalHeight;
      const boxAspect = width / height;
      let drawW = width;
      let drawH = height;
      let offsetX = 0;
      let offsetY = 0;

      if (imgAspect > boxAspect) {
        drawH = height;
        drawW = height * imgAspect;
        offsetX = (width - drawW) * 0.5;
      } else {
        drawW = width;
        drawH = width / imgAspect;
        offsetY = (height - drawH) * 0.35;
      }

      offCtx.drawImage(img, offsetX, offsetY, drawW, drawH);
      const data = offCtx.getImageData(0, 0, width, height).data;

      for (let y = 0; y < height; y += stepSize) {
        for (let x = 0; x < width; x += stepSize) {
          const idx = (y * width + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

          if (lum > 0.11) {
            const nx = (x / width - 0.5) * 2;
            const ny = (y / height - 0.48) * 2;
            const dist = Math.sqrt(nx * nx + ny * ny);
            const edgeFade = Math.max(0, Math.min(1, 1.18 - dist * 0.65));
            const angle = Math.random() * Math.PI * 2;
            const spread = 18 + Math.random() * 48;

            const color =
              lum > 0.65
                ? "rgba(245, 243, 239,"
                : lum > 0.36
                ? "rgba(214, 164, 92,"
                : "rgba(232, 201, 154,";

            particles.push({
              tx: x,
              ty: y,
              x: x + Math.cos(angle) * spread,
              y: y + Math.sin(angle) * spread,
              vx: 0,
              vy: 0,
              size: 0.9 + lum * 1.45,
              baseAlpha: Math.min(0.62, (0.1 + lum * 0.48) * edgeFade),
              color,
              phase: (x * 0.03 + y * 0.025) % (Math.PI * 2),
              isSquare: lum > 0.32,
            });
          }
        }
      }

      revealStart = performance.now();
    };

    img.onload = () => {
      setImageLoaded(true);
      buildParticles();
    };

    if (img.complete && img.naturalWidth > 0) {
      setImageLoaded(true);
      buildParticles();
    }

    const handlePointerMove = (e) => {
      if (scrollFadeRef.current <= 0.05) return;
      pointerRef.current.x = e.clientX / (window.innerWidth || 1);
      pointerRef.current.y = e.clientY / (window.innerHeight || 1);
      pointerRef.current.active = true;
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
      pointerRef.current.x = 0.5;
      pointerRef.current.y = 0.5;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);

    const resizeObserver = new ResizeObserver(() => {
      buildParticles();
    });
    resizeObserver.observe(stage);

    const render = (now) => {
      rafId = window.requestAnimationFrame(render);
      if (scrollFadeRef.current <= 0.01) return;

      ctx.clearRect(0, 0, width, height);

      const time = now * 0.001;
      const elapsed = ready ? Math.max(0, now - revealStart) : 0;
      const revealProgress = Math.min(1, elapsed / 1050);
      const pointer = pointerRef.current;
      const px = pointer.x * width;
      const py = pointer.y * height;

      const targetTiltX = (pointer.y - 0.5) * -4;
      const targetTiltY = (pointer.x - 0.5) * 4;
      pointer.tiltX += (targetTiltX - pointer.tiltX) * 0.06;
      pointer.tiltY += (targetTiltY - pointer.tiltY) * 0.06;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const wave = Math.sin(time * 1.15 + p.phase) * 0.35;

        const targetX = p.tx + wave + pointer.tiltY * 0.8;
        const targetY = p.ty + wave * 0.65 - pointer.tiltX * 0.8;

        const ease = 0.08 + revealProgress * 0.08;
        p.vx += (targetX - p.x) * ease;
        p.vy += (targetY - p.y) * ease;

        if (pointer.active) {
          const dx = p.x - px;
          const dy = p.y - py;
          const distSq = dx * dx + dy * dy;
          const radius = 100;
          if (distSq < radius * radius && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const force = ((radius - dist) / radius) * 2.2;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        p.vx *= 0.8;
        p.vy *= 0.8;
        p.x += p.vx;
        p.y += p.vy;

        const shimmer = 0.85 + Math.sin(time * 2.0 + p.phase) * 0.15;
        const alpha = p.baseAlpha * shimmer * Math.min(1, revealProgress * 1.3 + 0.15);

        ctx.fillStyle = `${p.color}${alpha.toFixed(3)})`;
        if (p.isSquare) {
          ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (let i = 0; i < dustMotes.length; i++) {
        const m = dustMotes[i];
        m.x += m.vx + Math.sin(time * 0.6 + m.phase) * 0.1;
        m.y += m.vy;
        if (m.y < -8) {
          m.y = height + 8;
          m.x = Math.random() * width;
        }
        if (m.x < -8) m.x = width + 8;
        if (m.x > width + 8) m.x = -8;

        const pulse = 0.6 + Math.sin(time * 1.4 + m.phase) * 0.4;
        ctx.fillStyle = m.isChampagne
          ? `rgba(232, 201, 154, ${(m.alpha * pulse).toFixed(3)})`
          : `rgba(214, 164, 92, ${(m.alpha * pulse).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      resizeObserver.disconnect();
    };
  }, [imageSrc, backdrop?.enabled, tier, reducedMotion, ready, showParticles]);

  if (!backdrop?.enabled || !imageSrc) {
    return null;
  }

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#080909]"
      style={{ willChange: "opacity" }}
    >
      <img
        src={imageSrc}
        alt={backdrop.alt || "Portfolio background"}
        onLoad={() => setImageLoaded(true)}
        className={`w-full h-full object-cover object-center transition-opacity duration-700 ${
          reducedMotion || imageLoaded ? "opacity-92" : "opacity-0"
        }`}
      />

      {!reducedMotion && showParticles && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 z-10 w-full h-full pointer-events-none mix-blend-screen"
        />
      )}

      <div
        className="absolute inset-0 z-20"
        style={{
          background: `radial-gradient(circle at 60% 45%, rgba(8, 9, 9, ${
            backdrop.dimOpacity ?? 0.36
          }) 0%, rgba(20, 20, 20, 0.56) 55%, rgba(8, 9, 9, 0.9) 100%)`,
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-56 z-20"
        style={{
          background:
            "linear-gradient(to bottom, rgba(8, 9, 9, 0) 0%, rgba(8, 9, 9, 0.78) 58%, #080909 100%)",
        }}
      />
    </div>
  );
}
