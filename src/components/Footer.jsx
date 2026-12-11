"use client";

/**
 * Minimal single-row studio footer matching the requested layout.
 */
export function Footer({ personal, footer, socials }) {
  const displayName = personal?.name || "Tushar Kanta Minz";
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-[#080909] border-t border-[#F5F3EF]/12 py-7 overflow-hidden">
      <div className="w-full px-5 sm:px-8 lg:px-14 xl:px-20 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm sm:text-base font-bold uppercase tracking-[0.06em] text-[#F5F3EF]">
          {displayName}
        </p>

        <p className="text-xs text-[#999999] text-center">
          {footer?.copyrightText
            ? footer.copyrightText
            : `© ${currentYear} ${displayName}. ${
                footer?.tagline || "Engineered for Impact."
              }`}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-5">
          {(socials || []).map((s) => (
            <a
              key={s.id}
              href={s.url}
              target={s.id === "email" ? undefined : "_blank"}
              rel={s.id === "email" ? undefined : "noopener noreferrer"}
              className="text-xs font-medium uppercase tracking-[0.12em] text-[#999999] hover:text-[#D6A45C] transition-colors"
            >
              {s.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
