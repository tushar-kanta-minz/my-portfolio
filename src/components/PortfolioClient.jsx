"use client";

import { useEffect, useState } from "react";
import { BackgroundStage } from "@/components/BackgroundStage";
import { IntroOverlay } from "@/components/IntroOverlay";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { AboutSection } from "@/components/AboutSection";
import { ProjectsUniverse } from "@/components/ProjectsUniverse";
import { SkillsSection } from "@/components/SkillsSection";
import { AchievementsSection } from "@/components/AchievementsSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";

export function PortfolioClient({ initialData }) {
  const [introReady, setIntroReady] = useState(false);
  const [data, setData] = useState(initialData);

  // Refresh public portfolio data when returning to the tab after admin edits
  useEffect(() => {
    const syncLatest = async () => {
      try {
        const res = await fetch("/api/portfolio", { cache: "no-store" });
        if (res.ok) {
          const fresh = await res.json();
          setData(fresh);
        }
      } catch {
        // Keep current rendered data on transient fetch error
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        syncLatest();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const visibility = data.sectionVisibility || {};
  const showAbout = visibility.about !== false && data.about?.isPublished !== false;
  const showProjects = visibility.projects !== false;
  const showSkills = visibility.skills !== false;
  const showAchievements = visibility.achievements !== false;
  const showContact = visibility.contact !== false;

  const visibleNavigation = (data.navigation || []).filter((item) => {
    if (item.id === "about") return showAbout;
    if (item.id === "projects") return showProjects;
    if (item.id === "skills") return showSkills;
    if (item.id === "achievements") return showAchievements;
    if (item.id === "contact") return showContact;
    return true;
  });

  return (
    <div className="relative min-h-screen bg-[#080909] text-[#F5F3EF]">
      <BackgroundStage
        backdrop={data.heroBackdrop}
        showParticles={data.websiteSettings?.showParticleOverlay !== false}
      />
      <IntroOverlay onComplete={() => setIntroReady(true)} />
      <Navbar
        navigation={visibleNavigation}
        socials={data.socials}
        resume={data.resume}
      />
      <main id="main-content" className="relative z-10 bg-transparent">
        <HeroSection
          introReady={introReady}
          personal={data.personal}
          resume={data.resume}
          socials={data.socials}
        />
        {showAbout && <AboutSection about={data.about} resume={data.resume} />}
        {showProjects && (
          <ProjectsUniverse
            projectsSection={data.projectsSection}
            projects={data.projects}
          />
        )}
        {showSkills && (
          <SkillsSection
            skillsSection={data.skillsSection}
            skillCategories={data.skillCategories}
          />
        )}
        {showAchievements && (
          <AchievementsSection
            achievementsSection={data.achievementsSection}
            achievements={data.achievements}
          />
        )}
        {showContact && (
          <ContactSection
            contact={data.contact}
            socials={data.socials}
            personal={data.personal}
          />
        )}
      </main>
      <div className="relative z-10">
        <Footer
          personal={data.personal}
          footer={data.footer}
          socials={data.socials}
        />
      </div>
    </div>
  );
}
