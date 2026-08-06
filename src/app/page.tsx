"use client";

import { useState } from "react";
import LoadingScreen from "@/components/LoadingScreen";
import HeroSection from "@/components/HeroSection";
import TextRevealSection from "@/components/TextRevealSection";
import WorksSection from "@/components/WorksSection";
import ProcessSection from "@/components/ProcessSection";
import SpecialtiesSection from "@/components/SpecialtiesSection";
import SkillsSection from "@/components/SkillsSection";
import ExperienceSection from "@/components/ExperienceSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";

export default function Home() {
  const [loaded, setLoaded] = useState(false);

  return (
    <SmoothScroll>
      {/* Loading overlay */}
      <LoadingScreen onComplete={() => setLoaded(true)} />

      {/* Main content */}
      <div
        className={[
          "flex flex-col flex-1",
          "transition-opacity duration-700 ease-in-out",
          loaded ? "opacity-100" : "opacity-0",
        ].join(" ")}
      >
        {/* Section 1: Dark hero */}
        <HeroSection />

        {/* Section 2: Light intro (off-white bg) */}
        <TextRevealSection />

        {/* Section 3: Portfolio cards + client logos (same off-white) */}
        <WorksSection />

        {/* Section 4: Approach Style cards (same off-white) */}
        <ProcessSection />

        {/* Section 5: Specialties (dark) */}
        <SpecialtiesSection />

        {/* Section 6: Skills (dark) */}
        <SkillsSection />

        {/* Section 7: Experience (dark) */}
        <ExperienceSection />

        {/* Section 8: Testimonials */}
        <TestimonialsSection />

        {/* Footer */}
        <Footer />
      </div>
    </SmoothScroll>
  );
}
