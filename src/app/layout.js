import { Manrope, Satisfy, Playwrite_AU_SA, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { portfolioConfig } from "@/data/portfolio";
import { getPublicCmsPortfolio } from "@/lib/cms";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const satisfy = Satisfy({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-satisfy",
  display: "swap",
});

const playwrite = Playwrite_AU_SA({
  weight: "400",
  preload: false,
  variable: "--font-playwrite",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export async function generateMetadata() {
  let ws = null;
  let personal = portfolioConfig.personal;
  try {
    const data = await getPublicCmsPortfolio();
    ws = data?.websiteSettings;
    personal = data?.personal || portfolioConfig.personal;
  } catch {
    // Fallback to static metadata if database is unavailable during build
  }

  const title = ws?.siteTitle || `${personal.name} — Developer Portfolio`;
  const description = ws?.siteDescription || personal.description;
  const keywords =
    ws?.keywords?.length > 0
      ? ws.keywords
      : [
          "Tushar Kanta Minz",
          "Software Developer",
          "Machine Learning",
          "Next.js Portfolio",
          "Creative Developer",
        ];

  return {
    title,
    description,
    keywords,
    ...(ws?.faviconUrl
      ? {
          icons: {
            icon: ws.faviconUrl,
            apple: ws.faviconUrl,
          },
        }
      : {}),
    openGraph: {
      title,
      description,
      ...(ws?.ogImageUrl ? { images: [{ url: ws.ogImageUrl }] } : {}),
    },
  };
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${manrope.variable} ${satisfy.variable} ${playwrite.variable} ${jetbrainsMono.variable} dark`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#080909] text-[#F5F3EF] antialiased selection:bg-[#D6A45C]/30 selection:text-[#F5F3EF]"
      >
        <div className="film-grain" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
