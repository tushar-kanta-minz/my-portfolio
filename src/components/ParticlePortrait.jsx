"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useReducedMotionSafe, useViewportTier } from "@/hooks/useReducedMotionSafe";

const VERTEX_SHADER = `
  uniform float uTime;
  uniform float uAssemble;
  uniform vec3 uMouse;
  uniform float uMouseActive;
  uniform float uPixelRatio;
  uniform float uReducedMotion;

  attribute vec3 aRandomPos;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aSeed;
  attribute float aBrightness;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;

    // Smooth cubic ease-out assembly from scattered 3D cloud into portrait
    float t = clamp(uAssemble, 0.0, 1.0);
    float eased = 1.0 - pow(1.0 - t, 3.0);
    vec3 pos = mix(aRandomPos, position, eased);

    // Subtle organic floating drift (disabled under prefers-reduced-motion)
    if (uReducedMotion < 0.5) {
      float floatAmp = mix(0.08, 0.022, eased) * (0.45 + aBrightness * 0.75);
      pos.x += sin(uTime * 0.85 + aSeed * 6.2831) * floatAmp;
      pos.y += cos(uTime * 0.72 + aSeed * 4.7123) * floatAmp;
      pos.z += sin(uTime * 0.65 + aSeed * 3.1415) * floatAmp * 1.4;
    }

    // Gentle cursor repulsion via projected 3D raycast intersection
    if (uMouseActive > 0.01 && uReducedMotion < 0.5) {
      vec2 delta = pos.xy - uMouse.xy;
      float dist = length(delta);
      float radius = 0.72;
      if (dist < radius && dist > 0.0001) {
        float strength = (1.0 - dist / radius);
        float smoothPush = strength * strength * uMouseActive;
        vec2 dir = normalize(delta);
        pos.xy += dir * smoothPush * 0.34;
        pos.z -= smoothPush * 0.28;
      }
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depthScale = clamp(4.2 / max(1.0, -mvPosition.z), 0.55, 1.75);
    gl_PointSize = aSize * uPixelRatio * depthScale;

    vAlpha = clamp((0.35 + aBrightness * 0.65) * (0.25 + 0.75 * eased), 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Soft glowing circular particle: bright core + warm radial halo
    float core = smoothstep(0.5, 0.05, d);
    float glow = pow(core, 1.45);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

/**
 * Reusable Three.js GPU-accelerated 3D Particle Portrait component.
 * Samples an uploaded photograph on an offscreen canvas and reconstructs the face
 * and upper-body silhouette from thousands of interactive luminous 3D particles.
 */
export function ParticlePortrait({ src, alt = "3D Particle Portrait", ready = true }) {
  const containerRef = useRef(null);
  const reducedMotion = useReducedMotionSafe();
  const tier = useViewportTier();
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !src) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      const t = window.setTimeout(() => setWebglUnavailable(true), 0);
      return () => window.clearTimeout(t);
    }

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 540;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 0, 4.3);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    const hitPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hitPoint = new THREE.Vector3();
    const smoothMouse = new THREE.Vector3(0, 0, 0);

    let pointerActive = false;
    let mousePresence = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let pointsMesh = null;
    let geometry = null;
    let material = null;
    let rafId = 0;
    let isVisible = true;
    let disposed = false;
    let assembleStart = performance.now();

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = src;

    const buildPointCloud = () => {
      if (disposed || !img.complete || img.naturalWidth === 0) return;

      // Offscreen pixel sampling resolution scales gracefully by device tier
      const sampleW = tier === "mobile" ? 132 : tier === "tablet" ? 176 : 228;
      const sampleH = Math.round(sampleW * 1.18);

      const off = document.createElement("canvas");
      off.width = sampleW;
      off.height = sampleH;
      const ctx = off.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      // Cover-crop portrait biased slightly upward so head & shoulders frame cleanly
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const boxAspect = sampleW / sampleH;
      let drawW = sampleW;
      let drawH = sampleH;
      let offsetX = 0;
      let offsetY = 0;

      if (imgAspect > boxAspect) {
        drawH = sampleH;
        drawW = sampleH * imgAspect;
        offsetX = (sampleW - drawW) * 0.5;
      } else {
        drawW = sampleW;
        drawH = sampleW / imgAspect;
        offsetY = (sampleH - drawH) * 0.2;
      }

      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
      const { data } = ctx.getImageData(0, 0, sampleW, sampleH);

      // First pass: compute grayscale luminance grid for edge & detail weighting
      const lumGrid = new Float32Array(sampleW * sampleH);
      for (let i = 0; i < sampleW * sampleH; i++) {
        const idx = i * 4;
        const a = data[idx + 3] / 255;
        lumGrid[i] =
          ((0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) /
            255) *
          a;
      }

      const positions = [];
      const randomPositions = [];
      const colors = [];
      const sizes = [];
      const seeds = [];
      const brightnesses = [];

      const amber = new THREE.Color("#D6A45C");
      const champagne = new THREE.Color("#E8C99A");
      const warmWhite = new THREE.Color("#F5F3EF");
      const softWhite = new THREE.Color("#FFFFFF");
      const tempColor = new THREE.Color();

      const worldW = 2.65;
      const worldH = worldW * (sampleH / sampleW);

      for (let y = 1; y < sampleH - 1; y++) {
        for (let x = 1; x < sampleW - 1; x++) {
          const i = y * sampleW + x;
          const lum = lumGrid[i];

          // Local gradient magnitude highlights eyes, nose, jawline, and hair contours
          const gx = Math.abs(lumGrid[i + 1] - lumGrid[i - 1]);
          const gy = Math.abs(lumGrid[i + sampleW] - lumGrid[i - sampleW]);
          const edge = Math.min(1, (gx + gy) * 2.4);

          const nx = (x / sampleW - 0.5) * 2;
          const ny = (y / sampleH - 0.48) * 2;
          const radialDist = Math.sqrt(nx * nx + ny * ny);
          if (radialDist > 1.04) continue;

          const radialFade = Math.max(0, Math.min(1, 1.06 - radialDist));
          const signal = Math.max(lum, edge * 0.72);

          // Skip near-black background pixels unless rare disintegration dust
          const keepThreshold = tier === "mobile" ? 0.11 : 0.085;
          const isPortraitPixel = signal > keepThreshold;
          const isDisintegrationPixel =
            !isPortraitPixel && radialDist > 0.42 && radialDist < 1.0 && Math.random() < 0.032;

          if (!isPortraitPixel && !isDisintegrationPixel) continue;

          // Subtle concentration boost around brighter facial features & silhouette edges
          if (isPortraitPixel && lum < 0.2 && edge < 0.18 && Math.random() > 0.55) {
            continue;
          }

          const px = (x / sampleW - 0.5) * worldW + (Math.random() - 0.5) * 0.012;
          const py = -(y / sampleH - 0.5) * worldH + (Math.random() - 0.5) * 0.012;

          // Map luminance to 3D Z relief so facial highlights step forward
          const pz = isDisintegrationPixel
            ? (Math.random() - 0.5) * 0.85
            : lum * 0.58 + edge * 0.16 - 0.24 + (Math.random() - 0.5) * 0.06;

          positions.push(px, py, pz);

          // Scattered initial 3D coordinates for fluid portrait assembly
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const radius = 1.6 + Math.random() * 2.4;
          randomPositions.push(
            px + Math.sin(phi) * Math.cos(theta) * radius,
            py + Math.sin(phi) * Math.sin(theta) * radius,
            pz + Math.cos(phi) * radius
          );

          // Golden amber, champagne, and crisp warm-white color ramp
          const b = isDisintegrationPixel ? 0.25 + Math.random() * 0.35 : Math.min(1, lum * 1.12 + edge * 0.2);
          if (b > 0.78) {
            tempColor.copy(warmWhite).lerp(softWhite, (b - 0.78) / 0.22);
          } else if (b > 0.42) {
            tempColor.copy(champagne).lerp(warmWhite, (b - 0.42) / 0.36);
          } else {
            tempColor.copy(amber).lerp(champagne, b / 0.42);
          }

          colors.push(tempColor.r, tempColor.g, tempColor.b);

          const baseSize = tier === "mobile" ? 4.2 : 3.2;
          const pSize = isDisintegrationPixel
            ? baseSize * (0.55 + Math.random() * 0.7)
            : baseSize * (0.65 + b * 1.1 + edge * 0.45);
          sizes.push(pSize);

          seeds.push(Math.random());
          brightnesses.push(b * radialFade);
        }
      }

      if (pointsMesh) {
        scene.remove(pointsMesh);
        geometry?.dispose();
        material?.dispose();
      }

      geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute("aRandomPos", new THREE.Float32BufferAttribute(randomPositions, 3));
      geometry.setAttribute("aColor", new THREE.Float32BufferAttribute(colors, 3));
      geometry.setAttribute("aSize", new THREE.Float32BufferAttribute(sizes, 1));
      geometry.setAttribute("aSeed", new THREE.Float32BufferAttribute(seeds, 1));
      geometry.setAttribute("aBrightness", new THREE.Float32BufferAttribute(brightnesses, 1));

      material = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uAssemble: { value: reducedMotion ? 1 : 0 },
          uMouse: { value: new THREE.Vector3(0, 0, 0) },
          uMouseActive: { value: 0 },
          uPixelRatio: { value: pixelRatio },
          uReducedMotion: { value: reducedMotion ? 1 : 0 },
        },
      });

      pointsMesh = new THREE.Points(geometry, material);
      scene.add(pointsMesh);
      assembleStart = performance.now();
      setIsLoaded(true);
    };

    img.onload = buildPointCloud;
    img.onerror = () => {
      if (!disposed) setWebglUnavailable(true);
    };
    if (img.complete && img.naturalWidth > 0) {
      buildPointCloud();
    }

    const updatePointer = (clientX, clientY) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
      pointerNdc.set(nx, ny);
      pointerActive = true;
      targetTiltY = nx * 0.14;
      targetTiltX = -ny * 0.1;
    };

    const handlePointerMove = (e) => updatePointer(e.clientX, e.clientY);
    const handleTouchMove = (e) => {
      if (e.touches?.[0]) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const handlePointerLeave = () => {
      pointerActive = false;
      targetTiltX = 0;
      targetTiltY = 0;
    };

    container.addEventListener("pointermove", handlePointerMove, { passive: true });
    container.addEventListener("pointerleave", handlePointerLeave);
    container.addEventListener("touchstart", handleTouchMove, { passive: true });
    container.addEventListener("touchmove", handleTouchMove, { passive: true });
    container.addEventListener("touchend", handlePointerLeave);

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const resizeObserver = new ResizeObserver(() => {
      if (!container || disposed) return;
      const w = container.clientWidth || 480;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const renderLoop = (now) => {
      rafId = window.requestAnimationFrame(renderLoop);
      if (!isVisible || !pointsMesh || !material) return;

      const timeSec = now * 0.001;
      material.uniforms.uTime.value = timeSec;

      if (reducedMotion) {
        material.uniforms.uAssemble.value = 1;
        material.uniforms.uReducedMotion.value = 1;
      } else {
        const elapsed = ready ? Math.max(0, now - assembleStart) : 0;
        material.uniforms.uAssemble.value = Math.min(1, elapsed / 1450);
        material.uniforms.uReducedMotion.value = 0;
      }

      if (pointerActive) {
        raycaster.setFromCamera(pointerNdc, camera);
        if (raycaster.ray.intersectPlane(hitPlane, hitPoint)) {
          smoothMouse.lerp(hitPoint, 0.16);
        }
        mousePresence += (1 - mousePresence) * 0.12;
      } else {
        mousePresence += (0 - mousePresence) * 0.06;
      }

      material.uniforms.uMouse.value.copy(smoothMouse);
      material.uniforms.uMouseActive.value = mousePresence;

      if (!reducedMotion) {
        pointsMesh.rotation.y += (targetTiltY - pointsMesh.rotation.y) * 0.06;
        pointsMesh.rotation.x += (targetTiltX - pointsMesh.rotation.x) * 0.06;
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
      container.removeEventListener("touchstart", handleTouchMove);
      container.removeEventListener("touchmove", handleTouchMove);
      container.removeEventListener("touchend", handlePointerLeave);
      observer.disconnect();
      resizeObserver.disconnect();
      geometry?.dispose();
      material?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [src, tier, reducedMotion, ready]);

  if (webglUnavailable) {
    return (
      <div className="relative w-full max-w-[490px] aspect-[4/4.6] mx-auto rounded-3xl overflow-hidden bg-[#080909]/80 border border-[#E8C99A]/15">
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover object-top opacity-90"
        />
      </div>
    );
  }

  return (
    <div
      className="relative w-full max-w-[520px] aspect-[4/4.6] mx-auto select-none"
      role="img"
      aria-label={alt}
    >
      {/* Subtle golden amber studio halo behind the 3D point cloud */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(214,164,92,0.22) 0%, rgba(232,201,154,0.06) 45%, rgba(8,9,9,0) 74%)",
          filter: "blur(24px)",
        }}
      />

      {/* WebGL Three.js Points Canvas */}
      <div
        ref={containerRef}
        className={`relative z-10 w-full h-full transition-opacity duration-700 ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
