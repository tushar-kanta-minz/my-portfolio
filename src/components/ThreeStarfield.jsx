"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useReducedMotionSafe, useViewportTier } from "@/hooks/useReducedMotionSafe";

/**
 * Three.js WebGL ambient golden starfield behind the 3D Project Universe.
 * Reacts subtly to the universe's orbital rotation angle.
 */
export function ThreeStarfield({ orbitAngleRef }) {
  const mountRef = useRef(null);
  const reducedMotion = useReducedMotionSafe();
  const tier = useViewportTier();

  useEffect(() => {
    if (reducedMotion || !mountRef.current) return;

    const container = mountRef.current;
    const width = container.clientWidth || 1000;
    const height = container.clientHeight || 620;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
    camera.position.z = 12;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "high-performance" });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const count = tier === "mobile" ? 160 : tier === "tablet" ? 320 : 540;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const gold = new THREE.Color("#D6A45C");
    const champagne = new THREE.Color("#E8C99A");
    const warmWhite = new THREE.Color("#F5F3EF");

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const radius = 3.5 + Math.random() * 14;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.85;

      positions[i3] = Math.cos(theta) * Math.cos(phi) * radius;
      positions[i3 + 1] = Math.sin(phi) * radius * 0.65;
      positions[i3 + 2] = Math.sin(theta) * Math.cos(phi) * radius - 3;

      const pick = Math.random();
      const c = pick < 0.55 ? gold : pick < 0.85 ? champagne : warmWhite;
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: tier === "mobile" ? 0.09 : 0.075,
      vertexColors: true,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1000;
      const h = container.clientHeight || 620;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let rafId = 0;
    const startTime = performance.now();

    const animate = (now) => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible) return;

      const elapsed = (now - startTime) * 0.001;
      const orbitOffset = orbitAngleRef?.current || 0;
      points.rotation.y = orbitOffset * 0.45 + elapsed * 0.025;
      points.rotation.x = Math.sin(elapsed * 0.14) * 0.08;
      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      resizeObserver.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion, tier, orbitAngleRef]);

  return (
    <div
      ref={mountRef}
      className="pointer-events-none absolute inset-0 z-0 opacity-85"
      aria-hidden="true"
    />
  );
}
