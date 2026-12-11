"use client";

import * as simpleIcons from "simple-icons";
import { Code2, Globe, Mail } from "lucide-react";

const LIGHT_BACKING_KEYS = new Set([
  "siGithub",
  "siNextdotjs",
  "siExpress",
  "siThreedotjs",
  "siVercel",
]);

/**
 * Renders authentic technology logos in their ORIGINAL brand colors.
 * Supports uploaded custom logo images (`logoUrl`) as well as Simple Icons SVG marks.
 */
export function SkillLogo({ name, iconKey, logoUrl, brandColor, className = "w-7 h-7" }) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={`${name} logo`}
        className={`${className} object-contain`}
      />
    );
  }

  // Dual-color official Python mark (Blue + Yellow)
  if (iconKey === "siPython") {
    return (
      <svg
        role="img"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Python"
      >
        <path
          fill="#3776AB"
          d="M11.914 0C5.82 0 6.2 2.656 6.2 2.656l.007 2.752h5.814v.826H3.9S0 5.789 0 11.969c0 6.18 3.403 5.96 3.403 5.96h2.03v-2.867s-.109-3.42 3.35-3.42h5.766s3.24.052 3.24-3.148V3.202S18.28 0 11.914 0zM8.708 1.85a1.045 1.045 0 1 1 0 2.09 1.045 1.045 0 0 1 0-2.09z"
        />
        <path
          fill="#FFD43B"
          d="M12.086 24c6.094 0 5.714-2.656 5.714-2.656l-.007-2.752h-5.814v-.826h8.121S24 18.211 24 12.031c0-6.18-3.403-5.96-3.403-5.96h-2.03v2.867s.109 3.42-3.35 3.42H9.451s-3.24-.052-3.24 3.148v5.292S5.72 24 12.086 24zm3.206-1.85a1.045 1.045 0 1 1 0-2.09 1.045 1.045 0 0 1 0 2.09z"
        />
      </svg>
    );
  }

  // Tri-color official OpenCV rings (Red, Green, Blue)
  if (iconKey === "siOpencv") {
    return (
      <svg
        role="img"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="OpenCV"
      >
        <path
          fill="#FF2D20"
          d="M12 1.5a4.8 4.8 0 0 0-4.16 7.2l2.1-1.21a2.38 2.38 0 1 1 4.12 0l2.1 1.21A4.8 4.8 0 0 0 12 1.5z"
        />
        <path
          fill="#00E54A"
          d="M6.1 10.6a4.8 4.8 0 1 0 4.16 7.2l-2.1-1.21a2.38 2.38 0 1 1-2.06-3.57V10.6z"
        />
        <path
          fill="#2864FF"
          d="M17.9 10.6v2.42a2.38 2.38 0 1 1-2.06 3.57l-2.1 1.21a4.8 4.8 0 1 0 4.16-7.2z"
        />
      </svg>
    );
  }

  const icon = iconKey ? simpleIcons[iconKey] : null;
  if (!icon) {
    return <Code2 className={`${className} text-[#E8C99A]`} aria-hidden="true" />;
  }

  const needsLightBadge = LIGHT_BACKING_KEYS.has(iconKey);
  const resolvedColor = brandColor || `#${icon.hex}`;

  if (needsLightBadge) {
    return (
      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#F5F3EF] text-[#111111] shadow-sm">
        <svg
          role="img"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
          fill="currentColor"
          className="w-5 h-5"
          aria-label={icon.title}
        >
          <path d={icon.path} />
        </svg>
      </span>
    );
  }

  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      fill={resolvedColor === "#000000" ? "#FFFFFF" : resolvedColor}
      className={className}
      aria-label={icon.title}
    >
      <path d={icon.path} />
    </svg>
  );
}

/**
 * Legacy helper alias for compatibility.
 */
export function BrandIcon({ iconKey, className = "w-6 h-6" }) {
  return <SkillLogo iconKey={iconKey} name={iconKey} className={className} />;
}

/**
 * Renders clean social brand icons.
 */
export function SocialIcon({ id, className = "w-4 h-4" }) {
  if (id === "github") {
    const gh = simpleIcons.siGithub;
    return (
      <svg
        role="img"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
        fill="currentColor"
        className={className}
        aria-label="GitHub"
      >
        <path d={gh.path} />
      </svg>
    );
  }

  if (id === "linkedin") {
    return (
      <svg
        role="img"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
        fill="currentColor"
        className={className}
        aria-label="LinkedIn"
      >
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    );
  }

  if (id === "instagram" && simpleIcons.siInstagram) {
    const ig = simpleIcons.siInstagram;
    return (
      <svg
        role="img"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
        fill="currentColor"
        className={className}
        aria-label="Instagram"
      >
        <path d={ig.path} />
      </svg>
    );
  }

  if (id === "x" && simpleIcons.siX) {
    const xIcon = simpleIcons.siX;
    return (
      <svg
        role="img"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
        fill="currentColor"
        className={className}
        aria-label="X"
      >
        <path d={xIcon.path} />
      </svg>
    );
  }

  if (id === "website") {
    return <Globe className={className} aria-hidden="true" />;
  }

  return <Mail className={className} aria-hidden="true" />;
}
